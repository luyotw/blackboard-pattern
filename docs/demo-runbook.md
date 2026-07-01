# Demo Runbook

This runbook demonstrates GitHub Issues as a blackboard pattern implementation.

## Setup

Prerequisites:

- GitHub CLI installed
- `gh auth status` passes
- write access to the target repository

Default repository:

```bash
export BLACKBOARD_REPO=luyotw/blackboard-pattern
```

## 1. Create A Blackboard Issue

```bash
gh issue create \
  --repo "$BLACKBOARD_REPO" \
  --title "[Blackboard Demo] Prove issue-based handoff with QA gate" \
  --body-file examples/demo-issue.md
```

Copy the issue number from the URL.

## 2. Run The Role Handoff

Post the example stage comments:

```bash
scripts/post_demo_comments.sh "$BLACKBOARD_REPO" <issue-number>
```

In a live class, you can pause after each comment and ask:

- What information did this role add?
- What did it avoid adding to keep the blackboard compact?
- Who owns the next step?
- What would break if this were only a Slack thread?

## 3. Update The Current State

After QA passes, update the issue body to the final compact state:

```bash
gh issue edit <issue-number> \
  --repo "$BLACKBOARD_REPO" \
  --body-file examples/demo-issue.qa-passed.md
```

The final body should not duplicate every comment. It should summarize the current state.

## 4. Validate The Live Issue

```bash
python3 scripts/validate_blackboard_issue.py \
  --repo "$BLACKBOARD_REPO" \
  --issue <issue-number>
```

For delivery-ready issues, add `--require-pr` after the issue body has a real PR URL in `Related PR`:

```bash
python3 scripts/validate_blackboard_issue.py \
  --repo "$BLACKBOARD_REPO" \
  --issue <issue-number> \
  --require-pr
```

Expected output:

```text
Blackboard validation PASSED
```

## 5. Optional Local Validation

Validate the example files without creating an issue:

```bash
python3 scripts/validate_blackboard_issue.py \
  --body-file examples/demo-issue.qa-passed.md \
  --comments-dir examples/comments
```

## Teaching Notes

The key distinction:

- GitHub Issue is the storage layer.
- Blackboard schema is the coordination contract.
- QA gate is the delivery boundary.

Without the schema, the issue becomes a discussion thread. Without QA, the workflow can look complete while still failing the user's real task.
