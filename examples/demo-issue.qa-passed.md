<!-- blackboard:v1 -->

## Blackboard Control

- Status: done
- Owner: user
- Next Handoff: none
- Last Updated: 2026-07-01
- Related PR: TBD
- Source of Truth: Issue body is the current state. Comments are append-only stage reports.

## Current State

- GitHub Issues can be used as a blackboard when the issue body follows a stable schema.
- Stage reports have been posted for spec, plan, develop, review, and QA.
- QA passed with evidence recorded in the QA comment.
- The task is ready for the user to inspect or close.

## Requirements

- Provide a GitHub Issue schema for blackboard tasks.
- Provide role responsibilities for spec, plan, develop, review, and QA.
- Provide sample stage comments that can be posted to a real issue.
- Provide a validator that checks the issue body and required stage comments.
- Include an explicit QA gate.

## Acceptance Criteria

- [x] A real GitHub issue can be opened from this template or example.
- [x] The issue contains required blackboard sections.
- [x] The demo includes comments for spec, plan, develop, review, and QA.
- [x] QA cannot pass without evidence.
- [x] The validator passes against the finished issue.

## Decisions

- Use the issue body as current state.
- Use comments as append-only stage reports.
- Require QA as a separate stage after review.
- Validate final state with `scripts/validate_blackboard_issue.py`.

## Todo

- [x] Spec
- [x] Plan
- [x] Develop
- [x] Review
- [x] QA

## Verification

- Local checks: `python3 scripts/validate_blackboard_issue.py --body-file examples/demo-issue.qa-passed.md --comments-dir examples/comments`
- Review result: PASS
- QA result: PASS
- Evidence: QA report comment plus validator output

## QA Gate

- QA Result: PASS
- QA Owner: qa
- Required Evidence:
  - environment used
  - exact steps executed
  - expected vs actual result
  - blocking bugs, if any

## Handoff Log

- spec -> plan: completed
- plan -> develop: completed
- develop -> review: completed
- review -> qa: completed
- qa -> user: completed
