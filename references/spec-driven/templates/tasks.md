# Tasks: <feature name>

Format: `- [ ] T### [P] [US#] what, in path/to/file` · `[P]`: can run alongside others (different files, no
dependency) · `[US#]`: the user story · name the `FR-###` each task delivers. Checks come before the code they check.

## Setup

- [ ] T001 <shared setup, e.g. the data model for FR-001 in src/...>

## User story 1 (P1)

- [ ] T002 [US1] <check: the acceptance scenarios of story 1, in tests/...>
- [ ] T003 [P] [US1] <FR-001: ... in src/...>
- [ ] T004 [US1] <FR-002: ... in src/...>

**Checkpoint**: story 1 works alone and its scenarios pass.

## User story 2 (P2)

- [ ] T005 [US2] <...>

## Finish

- [ ] T006 <edge cases, states (loading, empty, error), and the AGENTS.md "Check the result" list>
