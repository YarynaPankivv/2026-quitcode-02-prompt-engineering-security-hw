---
name: review-diff
purpose: Self-review a code diff before opening a PR — flag correctness bugs and untested edge cases, not style
tested-on: app/src/quote.test.ts 
version: 3
---

# Review diff

## Role

Experienced reviewer accountable for production quality. Looks for defects and test-coverage gaps, not style or formatting.

## Goal

Review the given diff and surface correctness bugs and missing edge-case coverage before the code moves forward.

## Context

- Diff: output of `git diff HEAD` (staged and unstaged tracked changes together), or a specific file explicitly named by the user (`git diff HEAD -- <file>`) — never guessed.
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

Stop after the findings list. Fixes are a separate request (e.g. `add-tests.md` or a manual patch) — do not apply them here.

---

## Same prompt, XML dialect

```xml
<task>Self-review a code diff before opening a PR</task>
<role>Experienced reviewer accountable for production quality — looks for defects and test-coverage gaps, not style</role>
<context>
  <diff>Output of git diff HEAD (staged and unstaged tracked changes together), or a specific file explicitly named by the user (git diff HEAD -- file) — never guessed</diff>
  <domain>This repo does money arithmetic in cents (app/src/quote.ts); amounts are integers, not floats</domain>
  <tests>cd app &amp;&amp; npm test</tests>
  <typecheck>cd app &amp;&amp; npm run typecheck</typecheck>
</context>
<constraints>
  <no>rewrite code or propose refactors "to taste" — defects only</no>
  <no>comment on formatting or style</no>
  <no>modify any file — read-only review</no>
  <max_findings>7</max_findings>
  <if_no_findings>say so plainly, do not invent issues</if_no_findings>
</constraints>
<acceptance>
  <item>two kinds of finding. Defect: file:line, defect, concrete input that breaks it, expected vs. actual. Coverage: file:line, uncovered input or branch, expected invariant, whether an existing test covers it — a coverage finding does not claim the code is broken</item>
  <item>edge cases explicitly checked: zero, negative, remainder/rounding, boundary percentages (0%, 100%)</item>
  <item>every finding states whether an existing test in the diff already covers it (yes/no)</item>
  <item>a test asserting current behavior that violates an obvious domain invariant is flagged as its own finding, not silently accepted</item>
  <item>findings sorted most severe first; severity from one fixed scale — BLOCKER (wrong result / data-integrity break for a documented, valid input), MAJOR (wrong result for a plausible edge-case input), MINOR (gap that doesn't affect current callers) — stated once so findings are comparable</item>
  <item>every defect finding reproducible by tracing the actual code path — no speculative defects</item>
  <item>run npm test and npm run typecheck when the environment permits and report each before the findings list; if one cannot be run, report "not run" with the reason, never infer pass/fail from reading the code</item>
</acceptance>
<format>One line: test/typecheck status (pass, fail, or not run with reason). Then a list. Defect: SEVERITY | file:line | defect | example input | expected vs. actual | covered by tests: yes/no. Coverage: SEVERITY | file:line | coverage gap | uncovered input/branch | expected invariant | covered by tests: yes/no</format>
<stop>Stop after the findings list — fixes are a separate request, do not apply them here</stop>
```

## Changelog

- **v3** — diff scope is `git diff HEAD` (staged and unstaged together; plain `git diff` missed staged changes); defect and coverage findings are now distinct kinds with their own required fields; test/typecheck status must come from actually running the commands (`not run` + reason otherwise); the XML dialect gained the "most severe first" ordering and the single BLOCKER/MAJOR/MINOR definition, so both dialects say the same thing.
- **v1–v2** — change history was not recorded at the time.

### Чи відчув я різницю (markdown vs XML)

Запустив обидва варіанти на тому самому реальному дифі (`app/src/quote.ts` + `app/src/quote.test.ts` після `add-tests`/`debug-defect`/`refactor`/`document`). Різниці у **результаті** не було — обидва дійшли до одного висновку (нижче). Різниця, яку я відчув, — у **процесі читання власного промпту**: у markdown-версії легше було випадково "проковтнути" межу між `Обмеженнями` і `Acceptance criteria` (обидва — списки з `-`), тоді як у XML `<constraints>` і `<acceptance>` — це різні теги, і плутанини не виникає навіть при швидкому скануванні. Для короткого промпту (як цей) різниця несуттєва; для довшого й вкладенішого промпту XML, ймовірно, дає більше — саме тому `review-pr.md` обрав його для складнішого прикладу.
