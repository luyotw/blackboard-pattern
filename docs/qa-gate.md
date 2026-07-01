# QA Gate

Review and QA are different stages.

Review asks: "Is the change technically acceptable?"

QA asks: "Does the delivered behavior satisfy the acceptance criteria in a real workflow?"

## Required QA Report Fields

Every QA comment must include:

- `QA Result: PASS` or `QA Result: FAIL`
- `Environment`
- `Steps Executed`
- `Expected Result`
- `Actual Result`
- `Evidence`
- `Blocking Bugs`

## PASS Criteria

QA can pass only when:

- every acceptance criterion is covered
- setup instructions are reproducible
- verification commands pass
- any known limitation is recorded
- no blocking bug remains

## FAIL Criteria

QA should fail when:

- an acceptance criterion is untested
- a command, screen, or workflow cannot be reproduced
- actual behavior differs from expected behavior
- evidence is missing
- the issue body and stage comments disagree about current state

## Handoff Rule

When QA fails, hand off to:

- `develop` if the implementation is wrong
- `plan` if the implementation approach is wrong
- `spec` if the acceptance criteria or requirement is unclear
- `user` if a product decision is required
