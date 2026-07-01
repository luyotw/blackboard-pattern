# GitHub Blackboard Pattern

This repository is a demo kit for teaching the blackboard pattern with GitHub Issues.

The core idea is deliberately small:

- The **issue body** is the current blackboard state.
- The **issue comments** are the append-only stage reports.
- Pull requests, commits, and CI output are linked as implementation evidence.
- A task is not done until the **QA gate** is explicitly passed.

This is not a replacement for GitHub Issues. It is a structure for using GitHub Issues as an agent-readable handoff board.

## Why This Exists

Most teams already use GitHub Issues, PRs, Slack, and docs. The hard part is not finding another place to write text. The hard part is making sure every agent or engineer can answer:

- What is the current state?
- Who owns the next step?
- What decisions have already been made?
- What still needs to be done?
- What evidence proves the work is ready?
- Has QA passed?

The blackboard pattern makes those answers explicit.

## GitHub Mapping

| Blackboard concept | GitHub implementation |
| --- | --- |
| Current state | Issue body |
| Stage reports | Issue comments |
| Ownership | `Owner` and `Next Handoff` fields |
| Decision log | `Decisions` section |
| Work queue | `Todo` section |
| Verification | `Verification` section plus linked PR/CI |
| QA gate | `QA Gate` section plus QA report comment |

## Demo Flow

Use the issue template in `.github/ISSUE_TEMPLATE/blackboard.md`, or create one from the example body:

```bash
gh issue create \
  --repo luyotw/blackboard-pattern \
  --title "[Blackboard Demo] Prove issue-based handoff with QA gate" \
  --body-file examples/demo-issue.md
```

Then post one stage report per role:

```bash
scripts/post_demo_comments.sh luyotw/blackboard-pattern <issue-number>
```

After the QA report is posted, update the issue body to the final state:

```bash
gh issue edit <issue-number> \
  --repo luyotw/blackboard-pattern \
  --body-file examples/demo-issue.qa-passed.md
```

Validate the live issue:

```bash
python3 scripts/validate_blackboard_issue.py \
  --repo luyotw/blackboard-pattern \
  --issue <issue-number>
```

For delivery-ready issues, require a real PR link as implementation evidence:

```bash
python3 scripts/validate_blackboard_issue.py \
  --repo luyotw/blackboard-pattern \
  --issue <issue-number> \
  --require-pr
```

Expected result:

```text
Blackboard validation PASSED
```

## Repository Tour

- `.github/ISSUE_TEMPLATE/blackboard.md`: issue template for a blackboard task
- `docs/schema.md`: required fields and update rules
- `docs/roles.md`: spec, plan, develop, review, and QA responsibilities
- `docs/qa-gate.md`: QA stage requirements
- `docs/demo-runbook.md`: end-to-end classroom demo instructions
- `examples/`: sample issue bodies and stage comments
- `scripts/validate_blackboard_issue.py`: validates a live GitHub issue or local examples

## Teaching Point

GitHub Issue is the tool. Blackboard is the contract.

Without a contract, the issue becomes a long discussion thread. With the contract, the issue becomes a compact shared state that agents can read, update, hand off, and QA.
