/**
 * Розрахунок кошторису для проєкту автоматизації.
 * Усі суми — у центах (цілі числа), щоб уникнути похибок float.
 *
 * Це навчальний модуль-ціль для промптів з `prompts/`.
 * Раніше містив реальну ваду (втрату центу при нерівному розподілі в
 * `splitInstallments`) — її знайдено й виправлено промптом з acceptance
 * criteria (Task A).
 */

export interface QuoteInput {
  /** Оцінка робіт у годинах */
  hours: number;
  /** Ставка за годину, у центах (напр. 5000 = $50.00) */
  rateCents: number;
  /** Знижка у відсотках, 0..100 (значення поза межами кидає RangeError) */
  discountPercent?: number;
}

/**
 * Ціна проєкту в центах з урахуванням знижки.
 * Кидає RangeError, якщо `discountPercent` поза межами 0..100 або NaN.
 */
export function estimateTotalCents(input: QuoteInput): number {
  const { hours, rateCents, discountPercent = 0 } = input;
  // Записано як заперечення «в межах», щоб NaN теж відхилявся (будь-яке порівняння з NaN хибне).
  if (!(discountPercent >= 0 && discountPercent <= 100)) {
    throw new RangeError(`discountPercent must be within 0..100, got ${discountPercent}`);
  }
  const gross = hours * rateCents;
  const discount = (gross * discountPercent) / 100;
  return Math.round(gross - discount);
}

/**
 * Розбити суму на `parts` рівних платежів (у центах).
 * Повертає масив довжиною `parts`; якщо сума не ділиться націло, залишок
 * (у центах) розподіляється по перших частинах масиву.
 * Кидає RangeError, якщо `parts` не є додатним цілим числом (0, від'ємне,
 * дробове на кшталт 2.5 або NaN).
 */
export function splitInstallments(totalCents: number, parts: number): number[] {
  if (!Number.isInteger(parts) || parts <= 0) {
    throw new RangeError(`parts must be a positive integer, got ${parts}`);
  }
  const each = Math.floor(totalCents / parts);
  const remainder = totalCents - each * parts;
  return Array.from({ length: parts }, (_, i) => each + (i < remainder ? 1 : 0));
}

/** Форматування центів у рядок на кшталт "$1,234.50". */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString("en-US");
  const frac = String(abs % 100).padStart(2, "0");
  return `${sign}$${whole}.${frac}`;
}
