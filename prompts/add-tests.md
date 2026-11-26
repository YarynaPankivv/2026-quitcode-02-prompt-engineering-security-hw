---
name: add-tests
purpose: Add missing test coverage for a TypeScript module, targeting the edge cases and invariants that expose real defects
tested-on: app/src/quote.ts
version: 4
---

# Add tests

## Role

Senior TypeScript developer who writes production code with tests.

## Goal

Extend the test suite for the target module so that its edge cases and invariants are actually verified, not just its happy path.

## Context

- Target source file: `app/src/quote.ts`.
- Corresponding test file: same name with `.test.ts` instead of `.ts`, in the same directory.
- Before writing any test, read the target file and list every exported function and its input/output contract.
- Domain note (applies when relevant): in this repo, money/amount values are integers in cents, not floats.
- Run tests with: `cd app && npm test`; typecheck with: `cd app && npm run typecheck`.

## Constraints

- Do NOT change the signature of any exported function in the target file.
- Do NOT add dependencies.
- Do NOT add input validation or behavior for inputs outside a function's documented contract (e.g. negative counts, out-of-range percentages) — flag such gaps instead of fixing them. The exception is a defect where the function already *promises* to reject the input (its JSDoc or error message says so) but does not — that is fixed minimally.
- Do NOT weaken, delete, or skip an existing test to make the suite pass — fix the root cause instead.
- Only touch the corresponding test file and, if a real defect is found, the minimal fix in the target source file.
- Stack: TypeScript + Vitest, matching the existing style in the target test file.

## Acceptance criteria

- [ ] Every exported function in the target file has at least one test beyond what's already covered.
- [ ] For every function that redistributes, splits, or partitions a total across multiple outputs, a test asserts the invariant that the outputs sum back to the original total exactly — not just that the result "looks plausible".
- [ ] For every function that formats, rounds, or does arithmetic on a numeric value, tests cover zero and at least one input that forces rounding (a fractional intermediate result). A negative-value test is required only if the function's documented contract permits negative input; if the contract excludes or is silent on it, the gap is listed in the response and no test or behavior change is added.
- [ ] For every function with a boundary-like parameter (percentage, count, size), tests cover its documented boundary values (e.g. 0%, 100%, a single-element case).
- [ ] For every defect found, the response shows the failing test's output (the failing input, actual vs. expected) obtained by running the new test against the *unfixed* code, before the fix is applied.
- [ ] Any defect that causes one of the above criteria to fail against the current implementation is fixed with a minimal, targeted change in the target source file.
- [ ] All pre-existing tests that were already correct remain green — none is weakened, removed, or skipped.
- [ ] `cd app && npm test` passes (green) and `cd app && npm run typecheck` passes with no errors.

## Response format

Return only the diff (or full updated file contents) for the changed file(s), followed by a short list of which defect(s), if any, were found and fixed.

## Stop

Stop once `npm test` and `npm run typecheck` are green and all acceptance criteria are met — do not refactor unrelated code, do not add tests for out-of-contract inputs, and do not add features beyond what's listed above.

## Changelog

- **v4** — negative-value tests are required only where the contract permits negative input (otherwise the gap is flagged, not fixed); the criterion and the constraint no longer contradict each other. A function that already promises to reject an input but doesn't is a fixable defect. New criterion: the response must show the failing test output on the unfixed code before the fix (a run of this prompt, see `docs/prompt-runs.md`, found and fixed the defect but never ran its new test against the old code).
- **v1–v3** — change history was not recorded at the time.
