import { describe, expect, it } from "vitest";
import { estimateTotalCents, formatMoney, splitInstallments } from "./quote.js";

// Базові (happy path) тести. Навмисно неповні — розширення покриття
// це і є ваш перший промпт з cookbook (Task A).

describe("estimateTotalCents", () => {
  it("рахує суму без знижки", () => {
    expect(estimateTotalCents({ hours: 10, rateCents: 5000 })).toBe(50000);
  });

  it("застосовує знижку", () => {
    expect(estimateTotalCents({ hours: 10, rateCents: 5000, discountPercent: 10 })).toBe(45000);
  });

  it("нульові години дають нуль", () => {
    expect(estimateTotalCents({ hours: 0, rateCents: 5000, discountPercent: 10 })).toBe(0);
  });

  it("знижка 100% занулює суму (гранична межа)", () => {
    expect(estimateTotalCents({ hours: 10, rateCents: 5000, discountPercent: 100 })).toBe(0);
  });

  it("від'ємні години (сторно/кредит) рахуються так само", () => {
    expect(estimateTotalCents({ hours: -10, rateCents: 5000 })).toBe(-50000);
  });

  it("округлює дробовий проміжний результат", () => {
    // gross = 999, discount = 999 * 7 / 100 = 69.93 → gross - discount = 929.07 → округлення до 929
    expect(estimateTotalCents({ hours: 3, rateCents: 333, discountPercent: 7 })).toBe(929);
  });

  it("кидає помилку при discountPercent < 0", () => {
    expect(() => estimateTotalCents({ hours: 10, rateCents: 5000, discountPercent: -10 })).toThrow(RangeError);
  });

  it("кидає помилку при discountPercent > 100", () => {
    expect(() => estimateTotalCents({ hours: 10, rateCents: 5000, discountPercent: 150 })).toThrow(RangeError);
  });

  it("кидає помилку при discountPercent === NaN (раніше повертав NaN замість помилки)", () => {
    expect(() => estimateTotalCents({ hours: 10, rateCents: 5000, discountPercent: NaN })).toThrow(RangeError);
  });
});

describe("splitInstallments", () => {
  it("ділить суму, що ділиться націло", () => {
    expect(splitInstallments(90000, 3)).toEqual([30000, 30000, 30000]);
  });

  it("ділить суму, що НЕ ділиться націло — залишок розподіляється по перших частинах", () => {
    expect(splitInstallments(100, 3)).toEqual([34, 33, 33]);
  });

  it("ділить на одну частину", () => {
    expect(splitInstallments(50000, 1)).toEqual([50000]);
  });

  it("нульова сума дає частини з нулів", () => {
    expect(splitInstallments(0, 4)).toEqual([0, 0, 0, 0]);
  });

  it("від'ємна сума ділиться коректно", () => {
    expect(splitInstallments(-100, 3)).toEqual([-33, -33, -34]);
  });

  it("частин більше, ніж центів (гранична межа)", () => {
    expect(splitInstallments(2, 5)).toEqual([1, 1, 0, 0, 0]);
  });

  it("інваріант: сума всіх частин завжди дорівнює totalCents", () => {
    const cases: Array<[number, number]> = [
      [100, 3],
      [90000, 3],
      [1, 7],
      [2, 5],
      [-100, 3],
      [0, 4],
      [123457, 10],
      [50000, 1],
    ];
    for (const [totalCents, parts] of cases) {
      const result = splitInstallments(totalCents, parts);
      expect(result).toHaveLength(parts);
      expect(result.reduce((sum, part) => sum + part, 0)).toBe(totalCents);
    }
  });

  it("кидає помилку при parts === 0", () => {
    expect(() => splitInstallments(100, 0)).toThrow(RangeError);
  });

  it("кидає помилку при parts < 0", () => {
    expect(() => splitInstallments(100, -3)).toThrow(RangeError);
  });

  // Регресія: до виправлення перевірка була лише `parts <= 0`, тож
  // splitInstallments(100, 2.5) повертала [40, 40] (сума 80 замість 100 — зникало 20 центів),
  // а splitInstallments(100, NaN) повертала [] (Array.from із довжиною NaN → 0).
  it("кидає помилку при дробовому parts (2.5), а не губить гроші", () => {
    expect(() => splitInstallments(100, 2.5)).toThrow(RangeError);
  });

  it("кидає помилку при parts === NaN", () => {
    expect(() => splitInstallments(100, NaN)).toThrow(RangeError);
  });
});

describe("formatMoney", () => {
  it("форматує центи", () => {
    expect(formatMoney(123450)).toBe("$1,234.50");
  });

  it("форматує від'ємні центи", () => {
    expect(formatMoney(-500)).toBe("-$5.00");
  });

  it("форматує нуль", () => {
    expect(formatMoney(0)).toBe("$0.00");
  });

  it("доповнює однозначні центи нулем зліва", () => {
    expect(formatMoney(105)).toBe("$1.05");
  });

  it("форматує суму менше долара", () => {
    expect(formatMoney(5)).toBe("$0.05");
  });

  it("форматує від'ємну суму менше долара", () => {
    expect(formatMoney(-5)).toBe("-$0.05");
  });
});
