# Spec-driven development: write what and why before how

For a feature bigger than one slice, or a new product, write the spec before any code, then the plan, then the
task list, and only then build, one user story at a time. This is the method of GitHub's
[Spec Kit](https://github.com/github/spec-kit) (MIT, Copyright GitHub, Inc.), adapted to this template: the
templates here are shorter, use `PRODUCT.md`, `DESIGN.md` and `AGENTS.md` as the project's fixed decisions, and
CI checks them. The full Spec Kit CLI (`specify init`) is not needed and is not installed unless `PRODUCT.md`
asks for it.

## The five steps

All files for one feature live in `specs/<NNN>-<short-name>/` (for example `specs/001-saved-recipes/`).

1. **Specify** (`spec.md`, from `templates/spec.md`): who it is for, what they can do and why, with no technology.
   User stories in priority order (P1 is the smallest thing worth shipping alone), each with an independent test
   and acceptance scenarios written as **Given / When / Then**. Requirements as `FR-001`..., success criteria as
   measurable `SC-001`.... Anything the person did not decide is written as
   `[NEEDS CLARIFICATION: the question]`, never guessed.
2. **Clarify**: ask the person the open questions, at most five, the ones that change scope or tests first.
   Write each answer into the spec and remove its marker. **No plan while a marker is left** (CI fails it).
3. **Plan** (`plan.md`, from `templates/plan.md`): how, within the fixed decisions: the stack and versions already
   chosen in `PRODUCT.md` and the repository, the screens and tokens from `DESIGN.md`, the data, the checks. Its
   gate is `AGENTS.md`: list any rule the plan would bend and stop for approval instead.
4. **Tasks** (`tasks.md`, from `templates/tasks.md`): numbered `T001`..., each one change with its file path,
   grouped by user story, `[P]` when it can run alongside others, `[US1]` for its story. A task that makes a check
   comes before the code it checks. **Every `FR-###` is named by at least one task** (CI checks the coverage).
5. **Implement**: one user story at a time, P1 first, as the slices in `AGENTS.md`. Tick tasks (`- [x]`) as
   they are done and run the checks after each story; a story is done when its acceptance scenarios pass.

## What CI checks (`.github/workflows/spec-check.yml`)

- `spec.md` has the sections, at least one user story with a priority and Given/When/Then scenarios, unique
  `FR-###` and `SC-###` ids.
- Once `plan.md` or `tasks.md` exists, `spec.md` has no `[NEEDS CLARIFICATION` left.
- `tasks.md`: every task line is `- [ ] T### ...` with unique ids, story tags name stories that exist, and every
  `FR-###` in the spec appears in some task.
- The workflow also breaks copies of the example on purpose and requires each break to fail.

`example/` is a filled-in feature (a recipe app's saved recipes) to copy the shape from.
