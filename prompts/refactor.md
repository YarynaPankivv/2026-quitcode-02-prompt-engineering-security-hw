---
name: refactor
purpose: Improve internal structure or readability of a module without changing its observable behavior
tested-on: app/src/quote.ts
version: 1
---

# Refactor

## Role

Senior TypeScript developer who refactors for clarity and maintainability without changing behavior.

## Goal

Improve the internal structure or readability of the target module while keeping every observable behavior identical.

## Context

- Target source file: `app/src/quote.ts`.
- Test file: `app/src/quote.test.ts` — the existing suite is the safety net for this refactor; it fully specifies current behavior.
- Run tests with: `cd app && npm test`; typecheck with: `cd app && npm run typecheck`.

## Constraints

- Do NOT change the name, parameters, or return type of any exported function.
- Do NOT change observable behavior for any input — this is a pure refactor, not a bug fix or feature (bug fixes belong to `debug-defect.md`).
- Do NOT modify `app/src/quote.test.ts` — if a refactor breaks an existing test, the refactor is wrong, not the test.
- Do NOT add or remove dependencies.
- Do NOT introduce new abstractions (helper modules, classes, config objects) unless they remove genuine, demonstrable duplication already present in the file.

## Acceptance criteria

- [ ] Every test in `app/src/quote.test.ts` passes unmodified, both before and after the refactor.
- [ ] No exported function's signature changed.
- [ ] Each individual change is justified in one line (what duplication, unclear naming, or dead code it removes) — no changes justified only by personal style preference.
- [ ] `cd app && npm test` passes (green) and `cd app && npm run typecheck` passes with no errors.

## Response format

Return the diff for the changed file(s), followed by a short list mapping each change to the one-line justification required above.

## Stop

Stop once tests and typecheck are green and all acceptance criteria are met — do not keep refactoring beyond the concrete issues identified, and do not touch files other than `app/src/quote.ts`.
