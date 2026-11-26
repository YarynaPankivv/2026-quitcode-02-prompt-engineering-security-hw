---
name: document
purpose: Bring a module's documentation (JSDoc, file header) up to date with its actual, current, test-verified behavior
tested-on: app/src/quote.ts
version: 3
---

# Document

## Role

Senior TypeScript developer who writes documentation that matches what the code actually does, not what it was originally intended to do.

## Goal

Update the documentation in the target module so every claim about behavior is accurate and verifiable against the current implementation and its tests.

## Context

- Target source file: `app/src/quote.ts`.
- The file's top-of-file comment still describes it as deliberately containing an unfixed defect for a training exercise — that claim predates fixes already applied (the `splitInstallments` remainder handling, and `RangeError` guards on `discountPercent` and `parts`) and needs to be re-verified, not assumed correct.
- All existing comments and JSDoc in this file are in Ukrainian — match that language for any new or edited text; do not switch to English or translate untouched comments.
- Test file: `app/src/quote.test.ts` — the source of truth for actual behavior; read it before writing or changing any documentation claim.
- Run tests with: `cd app && npm test`; typecheck with: `cd app && npm run typecheck`.

## Constraints

- Do NOT change any code logic — comments and documentation only.
- Do NOT change any function's signature.
- Do NOT modify `app/src/quote.test.ts`.
- Do NOT write or edit any comment in a language other than the one already used at that spot in the file (Ukrainian).
- Do NOT delete the file's framing as a training target used by `prompts/` — only correct the specific stale claim that it still has an unfixed defect.
- Do NOT rewrite a comment that is already accurate — touch only what's actually wrong or missing, to keep the diff minimal.
- Every documented behavior claim (return value, thrown error, valid input range) must be verifiable against the current implementation or an existing test — no aspirational, planned, or assumed behavior.
- Keep JSDoc concise: one core sentence per function/field, plus documented error/edge-case behavior only where it isn't obvious from the signature.

## Acceptance criteria

- [ ] The top-of-file comment accurately reflects the current state of the module — it no longer claims an unfixed defect is present, while still noting the file is a training target for `prompts/`.
- [ ] `splitInstallments`'s JSDoc documents: the requirement that `parts` is a positive integer and that violating it (0, negative, fractional, `NaN`) throws, and that when `totalCents` doesn't divide evenly, the remainder cents are distributed across the first parts (matching the behavior verified in `quote.test.ts`).
- [ ] `estimateTotalCents`'s JSDoc documents that an out-of-range `discountPercent` throws.
- [ ] `QuoteInput.discountPercent`'s JSDoc states the enforced `0..100` range and that a value outside it throws.
- [ ] No claim about the module's **behavior** (return value, thrown error, valid input range) exists that isn't backed by a test in `app/src/quote.test.ts` — each such claim is cross-checked against a specific test before being written. Statements that are not behavioral (for example, the note that the file is a training target for `prompts/`) are exempt but must be factually accurate.
- [ ] Every comment already accurate before this change is left byte-for-byte untouched.
- [ ] `cd app && npm test` passes (green) and `cd app && npm run typecheck` passes with no errors — confirming no code logic was changed.

## Response format

Return the diff for the changed file(s) (comments/docs only), followed by a short list mapping each documentation claim to the test that verifies it.

## Stop

Stop once the diff is produced and tests/typecheck are confirmed green — do not touch code logic, do not add new tests, do not document functions or files outside `app/src/quote.ts`.

## Changelog

- **v3** — the test-backing criterion now applies only to behavioral claims (non-behavioral notes are exempt but must be accurate); the `splitInstallments` criterion says `parts` must be a positive integer (0, negative, fractional and `NaN` throw), matching the tightened guard in `quote.ts`.
- **v1–v2** — change history was not recorded at the time.
