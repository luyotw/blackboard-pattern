# Roles

The demo uses five roles. They can be humans, agents, or named skills.

## spec

Goal: make the request unambiguous before implementation starts.

Responsibilities:

- clarify the problem and non-goals
- rewrite vague requests into requirements
- define acceptance criteria
- identify open questions
- update the issue body
- post a `spec` stage comment
- hand off to `plan`

## plan

Goal: produce a technical path that is small enough to execute and review.

Responsibilities:

- inspect relevant repository context
- decide the implementation approach
- split the work into concrete steps
- identify tests and verification commands
- update `Todo`, `Decisions`, and `Verification`
- post a `plan` stage comment
- hand off to `develop`

## develop

Goal: implement the approved plan without silently expanding scope.

Responsibilities:

- follow the plan and acceptance criteria
- keep commits focused
- run the planned checks
- record implementation evidence
- post a `develop` stage comment
- hand off to `review`

## review

Goal: catch correctness, maintainability, security, and process risks before QA.

Responsibilities:

- inspect the diff and related docs
- check that acceptance criteria are covered
- check that verification evidence exists
- call out blocking findings
- post a `review` stage comment
- hand off to `qa` if review passes, or back to `develop` / `plan` if it does not

## qa

Goal: validate the delivered behavior from the user's perspective.

Responsibilities:

- run the QA steps in a clean or declared environment
- compare expected and actual results
- record evidence
- mark `QA Result: PASS` or `QA Result: FAIL`
- post a `qa` stage comment
- hand off to `user` only when QA passes
