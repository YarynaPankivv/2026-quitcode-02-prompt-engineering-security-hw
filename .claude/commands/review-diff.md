---
description: Self-review a code diff before opening a PR - flags correctness bugs and untested edge cases, not style. Usage: /review-diff [file-or-scope, default: full git diff]
---

# Review diff

## Role

Experienced reviewer accountable for production quality. Looks for defects and test-coverage gaps, not style or formatting.

## Goal

Review the given diff and surface correctness bugs and missing edge-case coverage before the code moves forward.

## Context

- Diff scope: `$ARGUMENTS` (a specific file or path) if given; otherwise the full output of `git diff HEAD` (staged and unstaged tracked changes together) — never guess a narrower scope than what's actually asked for. When `$ARGUMENTS` names a scope, restrict the same command to it: `git diff HEAD -- <scope>`.
- Domain: this repo does money arithmetic in cents (`app/src/quote.ts`); amounts are integers, not floats.
- Tests: `cd app && npm test`; types: `cd app && npm run typecheck`.

## Constraints

- Do NOT rewrite code or propose refactors "to taste" — defects only.
- Do NOT comment on formatting or style — that's the linter's job.
- Do NOT modify any file — this is a read-only review.
- Maximum 7 findings, sorted most severe first.
- If there are no findings, say so plainly — do not invent issues to fill space.

## Acceptance criteria

- [ ] Findings are of two kinds. A **defect** finding (broken behavior) includes: file:line, what the defect is, a concrete input that breaks it, and the expected vs. actual result. A **coverage** finding (missing test) includes: file:line, the uncovered input or branch, the expected invariant, and whether an existing test covers it — it does not claim the code is broken.
- [ ] Edge cases are explicitly checked: zero, negative values, remainder/rounding, boundary percentages (0%, 100%).
- [ ] Every finding states whether an existing test in the diff already covers it (yes/no).
- [ ] If a test in the diff asserts the code's current behavior where that behavior violates an obvious domain invariant (e.g. the parts of a split must sum back to the original total), that is flagged as its own finding, not silently accepted.
- [ ] Severity is assigned from a fixed scale — BLOCKER (wrong result / data-integrity break for a documented, valid input), MAJOR (wrong result for a plausible edge-case input), MINOR (gap that doesn't affect current callers) — stated once so findings are comparable.
- [ ] Every defect finding is reproducible by tracing the actual code path — no speculative defects without a concrete failing input.
- [ ] Run `cd app && npm test` and `cd app && npm run typecheck` when the environment permits and report each result before the findings list; if a command cannot be run, report it as `not run` with the reason — never infer pass/fail from reading the code.

## Response format

- One line: `npm test` / `npm run typecheck` — pass, fail, or `not run` (with the reason).
- A list of findings. Defect: `SEVERITY | file:line | defect | example input | expected vs. actual | covered by tests: yes/no`. Coverage: `SEVERITY | file:line | coverage gap | uncovered input/branch | expected invariant | covered by tests: yes/no`.

## Stop

Stop after the findings list. Fixes are a separate request (e.g. `/add-tests` or a manual patch) — do not apply them here.
