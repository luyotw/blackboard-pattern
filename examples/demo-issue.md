<!-- blackboard:v1 -->

## Blackboard Control

- Status: spec
- Owner: spec
- Next Handoff: plan
- Last Updated: 2026-07-01
- Related PR: TBD
- Source of Truth: Issue body is the current state. Comments are append-only stage reports.

## Current State

- We need a classroom-safe demo of GitHub Issues used as a blackboard.
- The demo must show spec, plan, develop, review, and QA handoff.
- The issue body should stay compact enough for the next agent to read first.
- Stage comments should preserve evidence without bloating the current state.

## Requirements

- Provide a GitHub Issue schema for blackboard tasks.
- Provide role responsibilities for spec, plan, develop, review, and QA.
- Provide sample stage comments that can be posted to a real issue.
- Provide a validator that checks the issue body and required stage comments.
- Include an explicit QA gate.

## Acceptance Criteria

- [ ] A real GitHub issue can be opened from this template or example.
- [ ] The issue contains required blackboard sections.
- [ ] The demo includes comments for spec, plan, develop, review, and QA.
- [ ] QA cannot pass without evidence.
- [ ] The validator passes against the finished issue.

## Decisions

- Use the issue body as current state.
- Use comments as append-only stage reports.
- Require QA as a separate stage after review.

## Todo

- [ ] Spec
- [ ] Plan
- [ ] Develop
- [ ] Review
- [ ] QA

## Verification

- Local checks: TBD
- Review result: TBD
- QA result: TBD
- Evidence: TBD

## QA Gate

- QA Result: PENDING
- QA Owner: qa
- Required Evidence:
  - environment used
  - exact steps executed
  - expected vs actual result
  - blocking bugs, if any

## Handoff Log

- spec -> plan: pending
- plan -> develop: pending
- develop -> review: pending
- review -> qa: pending
- qa -> user: pending
