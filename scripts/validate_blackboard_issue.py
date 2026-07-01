#!/usr/bin/env python3
"""Validate a GitHub issue used as a blackboard handoff board."""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


REQUIRED_SECTIONS = [
    "Blackboard Control",
    "Current State",
    "Requirements",
    "Acceptance Criteria",
    "Decisions",
    "Todo",
    "Verification",
    "QA Gate",
    "Handoff Log",
]

REQUIRED_CONTROL_FIELDS = [
    "Status",
    "Owner",
    "Next Handoff",
    "Last Updated",
    "Related PR",
    "Source of Truth",
]

REQUIRED_STAGES = ["spec", "plan", "develop", "review", "qa"]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--body-file", type=Path, help="Validate a local issue body file")
    source.add_argument("--issue", type=int, help="GitHub issue number to validate")
    parser.add_argument("--repo", help="GitHub repository in owner/name form")
    parser.add_argument(
        "--comments-dir",
        type=Path,
        help="Directory of local stage comments for body-file validation",
    )
    parser.add_argument(
        "--allow-in-progress",
        action="store_true",
        help="Only validate the issue body schema; do not require all stage comments or QA PASS",
    )
    parser.add_argument(
        "--require-pr",
        action="store_true",
        help="Require Related PR to contain a GitHub pull request URL",
    )
    args = parser.parse_args()

    try:
        body, comments = load_inputs(args)
    except ValidationInputError as exc:
        print(f"Input error: {exc}", file=sys.stderr)
        return 2

    errors = validate_body(body)

    if args.require_pr:
        errors.extend(validate_related_pr(body))

    if not args.allow_in_progress:
        errors.extend(validate_stage_comments(comments))
        errors.extend(validate_qa_gate(body, comments))

    if errors:
        print("Blackboard validation FAILED")
        for error in errors:
            print(f"- {error}")
        return 1

    print("Blackboard validation PASSED")
    print(f"- Body sections checked: {len(REQUIRED_SECTIONS)}")
    if args.require_pr:
        print("- Related PR checked: GitHub pull request URL")
    if args.allow_in_progress:
        print("- Stage comments skipped: allow-in-progress")
    else:
        print(f"- Stage comments checked: {', '.join(REQUIRED_STAGES)}")
        print("- QA gate checked: PASS")
    return 0


class ValidationInputError(RuntimeError):
    pass


def load_inputs(args: argparse.Namespace) -> tuple[str, list[str]]:
    if args.issue is not None:
        if not args.repo:
            raise ValidationInputError("--repo is required with --issue")
        return load_github_issue(args.repo, args.issue)

    body = args.body_file.read_text(encoding="utf-8")
    comments: list[str] = []
    if args.comments_dir:
        if not args.comments_dir.is_dir():
            raise ValidationInputError(f"comments directory does not exist: {args.comments_dir}")
        for path in sorted(args.comments_dir.glob("*.md")):
            comments.append(path.read_text(encoding="utf-8"))
    return body, comments


def load_github_issue(repo: str, issue: int) -> tuple[str, list[str]]:
    command = [
        "gh",
        "issue",
        "view",
        str(issue),
        "--repo",
        repo,
        "--json",
        "body,comments",
    ]
    try:
        completed = subprocess.run(
            command,
            check=True,
            text=True,
            capture_output=True,
        )
    except FileNotFoundError as exc:
        raise ValidationInputError("gh CLI is not installed") from exc
    except subprocess.CalledProcessError as exc:
        detail = exc.stderr.strip() or exc.stdout.strip()
        raise ValidationInputError(f"gh issue view failed: {detail}") from exc

    payload = json.loads(completed.stdout)
    comments = [comment.get("body", "") for comment in payload.get("comments", [])]
    return payload.get("body", ""), comments


def validate_body(body: str) -> list[str]:
    errors: list[str] = []

    if "<!-- blackboard:v1 -->" not in body:
        errors.append("missing blackboard marker: <!-- blackboard:v1 -->")

    for section in REQUIRED_SECTIONS:
        if not has_heading(body, section):
            errors.append(f"missing required section: ## {section}")

    for field in REQUIRED_CONTROL_FIELDS:
        if not has_control_field(body, field):
            errors.append(f"missing Blackboard Control field: {field}")

    return errors


def validate_related_pr(body: str) -> list[str]:
    value = find_control_field_value(body, "Related PR")
    if value is None:
        return ["missing Blackboard Control field: Related PR"]

    if value.upper() == "TBD":
        return ["Related PR is required but is still TBD"]

    if not re.match(r"https://github\.com/[^/\s]+/[^/\s]+/pull/\d+(?:\s*)$", value):
        return ["Related PR must be a GitHub pull request URL"]

    return []


def validate_stage_comments(comments: list[str]) -> list[str]:
    errors: list[str] = []
    found = find_stage_comments(comments)

    for stage in REQUIRED_STAGES:
        if stage not in found:
            errors.append(f"missing required stage comment: {stage}")

    return errors


def validate_qa_gate(body: str, comments: list[str]) -> list[str]:
    errors: list[str] = []
    if not re.search(r"QA Result:\s*PASS", body, flags=re.IGNORECASE):
        errors.append("issue body QA Gate does not contain QA Result: PASS")

    qa_comments = find_stage_comments(comments).get("qa", [])
    if not qa_comments:
        errors.append("QA comment is required for QA gate validation")
        return errors

    if not any(re.search(r"QA Result:\s*PASS", comment, flags=re.IGNORECASE) for comment in qa_comments):
        errors.append("QA stage comment does not contain QA Result: PASS")

    required_qa_fields = [
        "Environment",
        "Steps Executed",
        "Expected Result",
        "Actual Result",
        "Evidence",
        "Blocking Bugs",
    ]
    joined_qa = "\n".join(qa_comments)
    for field in required_qa_fields:
        if not re.search(rf"^##?\s*{re.escape(field)}:?\s*$|^{re.escape(field)}:\s*$", joined_qa, flags=re.MULTILINE):
            errors.append(f"QA stage comment missing field: {field}")

    return errors


def has_heading(body: str, heading: str) -> bool:
    return re.search(rf"^##\s+{re.escape(heading)}\s*$", body, flags=re.MULTILINE) is not None


def has_control_field(body: str, field: str) -> bool:
    return re.search(rf"^-\s+{re.escape(field)}:\s+\S", body, flags=re.MULTILINE) is not None


def find_control_field_value(body: str, field: str) -> str | None:
    match = re.search(rf"^-\s+{re.escape(field)}:\s+(.+?)\s*$", body, flags=re.MULTILINE)
    if not match:
        return None
    return match.group(1).strip()


def find_stage_comments(comments: list[str]) -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    for comment in comments:
        match = re.search(r"<!--\s*blackboard:stage=([a-z-]+)\s*-->", comment)
        if match:
            found.setdefault(match.group(1), []).append(comment)
    return found


if __name__ == "__main__":
    raise SystemExit(main())
