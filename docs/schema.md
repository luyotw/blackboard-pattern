# Blackboard Schema

This demo uses one GitHub issue per task. The issue body is the compact source of truth; comments are stage reports and evidence.

## Required Marker

Every blackboard issue body must start with:

```md
<!-- blackboard:v1 -->
```

This gives validators and agents a stable way to identify the issue as a blackboard issue.

## Required Sections

Each issue body must contain these sections:

- `## Blackboard Control`
- `## Current State`
- `## Requirements`
- `## Acceptance Criteria`
- `## Decisions`
- `## Todo`
- `## Verification`
- `## QA Gate`
- `## Handoff Log`

## Blackboard Control Fields

The `Blackboard Control` section must include:

- `Status`: current stage or terminal state
- `Owner`: current responsible role
- `Next Handoff`: role that receives the task next
- `Last Updated`: date of the latest body update
- `Related PR`: PR URL or `TBD`
- `Source of Truth`: reminder that the body is current state and comments are reports

Recommended status values:

- `spec`
- `plan`
- `develop`
- `review`
- `qa`
- `done`
- `blocked`

## Comment Markers

Stage comments must include one marker:

```md
<!-- blackboard:stage=spec -->
<!-- blackboard:stage=plan -->
<!-- blackboard:stage=develop -->
<!-- blackboard:stage=review -->
<!-- blackboard:stage=qa -->
```

The marker lets agents and scripts distinguish the report type without guessing from prose.

## Update Rules

1. Only the current owner should rewrite the issue body.
2. Every owner should post a stage comment before handing off.
3. The issue body should stay compact. Put long logs in comments, PRs, or artifacts.
4. Decisions that affect future work must be copied into `Decisions`.
5. A task cannot be marked `done` until `QA Result: PASS` appears in the QA gate and QA comment.
6. If a stage is blocked, set `Status: blocked`, explain why in `Current State`, and set `Next Handoff` to the role or human who can unblock it.

## Why Body Plus Comments

Using only comments makes the issue hard for agents to summarize reliably. Using only the body loses audit history. The split keeps the current state short while preserving stage evidence.
