# Prompt cookbook

Бібліотека перевірених промптів команди. Кожен промпт — окремий файл за
структурою [`_template.md`](./_template.md), перевірений на реальній задачі
(ціль за замовчуванням — `app/`).

## Індекс

| Промпт | Що робить | Перевірено на |
|---|---|---|
| [`review-pr.md`](./review-pr.md) | Рев'ю дифу перед мержем (приклад-планка) | `app/src/quote.ts` |
| [`add-tests.md`](./add-tests.md) | Розширює тестове покриття модуля: крайові випадки й інваріанти, а не лише happy path | `app/src/quote.ts` — знайшов і допоміг зафіксувати ваду в `splitInstallments` |
| [`review-diff.md`](./review-diff.md) | Само-рев'ю дифу перед PR: дефекти й прогалини в тестах, не стиль. **У двох діалектах** (markdown + XML) | `app/src/quote.test.ts`/`quote.ts` diff — знайшов 3 MINOR-знахідки |
| [`debug-defect.md`](./debug-defect.md) | Перетворює мовчазну неправильну поведінку на явний fail-fast (throw) з тестами на це | `app/src/quote.ts` — `parts <= 0`, `discountPercent` поза 0..100 |
| [`refactor.md`](./refactor.md) | Покращує структуру коду без зміни поведінки; тести — недоторканний safety net | `app/src/quote.ts` — спростив побудову масиву в `splitInstallments` |
| [`document.md`](./document.md) | Оновлює документацію (JSDoc/file header) так, щоб кожне твердження було перевірене конкретним тестом | `app/src/quote.ts` |
| [`describe-docusign-integration.md`](./describe-docusign-integration.md) | Технічний бриф для розробника: інтеграція з DocuSign (надсилання на підпис + трекінг статусу), з прикладами API-запитів | `docs/docusign-integration-brief.md` |

Порівняння слабкого промпту, meta-prompting і `add-tests` на оригінальному коді з
вадою — з диффами й виводом тестів: [`docs/prompt-runs.md`](../docs/prompt-runs.md).

## Правила цієї бібліотеки

1. Один промпт — одна задача. Якщо в описі є «і ще», це два промпти.
2. Кожен промпт має **acceptance criteria**, які можна перевірити «так/ні».
3. Кожен промпт має **stop-правило** — де агент зупиняється.
4. Промпт без перевірки на реальній задачі у бібліотеку не потрапляє.
5. Змінюєте промпт — піднімайте `version` і пишіть, що саме змінилось.
