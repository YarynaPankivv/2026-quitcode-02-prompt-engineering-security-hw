---
name: debug-defect
purpose: Turn a known silent-wrong-output gap into explicit fail-fast behavior, with tests proving it
tested-on: app/src/quote.ts (splitInstallments parts<=0, estimateTotalCents discountPercent outside 0..100)
version: 1
---

# Debug defect

## Role

Senior TypeScript developer responsible for fixing a reported defect without expanding scope.

## Goal

Turn two known silent-wrong-behavior gaps in `app/src/quote.ts` (flagged by a prior `review-diff.md` run) into explicit, fail-fast behavior, covered by tests.

## Context

- Findings to fix:
  1. `splitInstallments(totalCents, parts)` with `parts <= 0`: `parts === 0` silently returns `[]`; `parts < 0` throws an opaque native `RangeError: Invalid array length`.
  2. `estimateTotalCents` with `discountPercent` outside the documented `0..100` range (see the JSDoc on `QuoteInput.discountPercent`) silently returns a negative or otherwise nonsensical total instead of rejecting the input.
- Source file: `app/src/quote.ts`.
- Test file: `app/src/quote.test.ts`.
- Run tests: `cd app && npm test`; typecheck: `cd app && npm run typecheck`.

## Constraints

- Do NOT change the return type or add new parameters to `estimateTotalCents` or `splitInstallments`.
- Chosen fix: throw a `RangeError` with a clear message for both out-of-contract cases — do NOT silently clamp or coerce, and do NOT change behavior for any documented-valid input.
- Do NOT touch `formatMoney` or any other function.
- Do NOT weaken or remove any existing passing test.

## Acceptance criteria

- [ ] `splitInstallments(totalCents, 0)` throws a `RangeError` naming the invalid `parts` value.
- [ ] `splitInstallments(totalCents, -3)` throws the same kind of `RangeError` (not the opaque native "Invalid array length").
- [ ] `estimateTotalCents` throws a `RangeError` when `discountPercent` is present and outside `0..100` (e.g. `-10` or `150`).
- [ ] Every documented-valid input already covered by existing tests still produces the exact same result as before (no regression).
- [ ] Each new throwing branch has at least one test asserting it throws (e.g. `expect(() => ...).toThrow(RangeError)`).
- [ ] `cd app && npm test` passes (green) and `cd app && npm run typecheck` passes with no errors.

## Response format

Return the diff for the changed file(s), followed by a one-line note per fixed finding: what was silent-wrong before, what happens now.

## Stop

Stop once tests and typecheck are green and all acceptance criteria are met — do not add validation for any input not explicitly listed above.
