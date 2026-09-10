---
description: Self-review a code diff before opening a PR - flags correctness bugs and untested edge cases, not style. Usage: /review-diff [file-or-scope, default: full git diff]
---

# Review diff

## Role

Experienced reviewer accountable for production quality. Looks for defects and test-coverage gaps, not style or formatting.

## Goal

Review the given diff and surface correctness bugs and missing edge-case coverage before the code moves forward.

## Context

- Diff scope: `$ARGUMENTS` (a specific file or path) if given; otherwise the full output of `git diff` (staged/unstaged) — never guess a narrower scope than what's actually asked for.
- Domain: this repo does money arithmetic in cents (`app/src/quote.ts`); amounts are integers, not floats.
- Tests: `cd app && npm test`; types: `cd app && npm run typecheck`.

## Constraints

- Do NOT rewrite code or propose refactors "to taste" — defects only.
- Do NOT comment on formatting or style — that's the linter's job.
- Do NOT modify any file — this is a read-only review.
- Maximum 7 findings, sorted most severe first.
- If there are no findings, say so plainly — do not invent issues to fill space.

## Acceptance criteria

- [ ] Each finding includes: file:line, what the defect is, a concrete input that breaks it, and the expected vs. actual result.
- [ ] Edge cases are explicitly checked: zero, negative values, remainder/rounding, boundary percentages (0%, 100%).
- [ ] For each finding, states whether an existing test in the diff already covers it (yes/no).
- [ ] If a test in the diff asserts the code's current behavior where that behavior violates an obvious domain invariant (e.g. the parts of a split must sum back to the original total), that is flagged as its own finding, not silently accepted.
- [ ] Severity is assigned from a fixed scale — BLOCKER (wrong result / data-integrity break for a documented, valid input), MAJOR (wrong result for a plausible edge-case input), MINOR (gap that doesn't affect current callers) — stated once so findings are comparable.
- [ ] Every finding is reproducible by tracing the actual code path — no speculative defects without a concrete failing input.
- [ ] Whether `cd app && npm test` and `cd app && npm run typecheck` currently pass is reported before the findings list.

## Response format

- One line: whether `npm test` / `npm run typecheck` currently pass.
- A list of findings. For each: `SEVERITY | file:line | defect | example input | expected vs. actual | covered by tests: yes/no`

## Stop

Stop after the findings list. Fixes are a separate request (e.g. `/add-tests` or a manual patch) — do not apply them here.
