import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_FEES, ars, bps, breakdown, formatArs } from "./money.ts";

test("ars convierte pesos a centavos enteros", () => {
  assert.equal(ars(1234.56), 123456);
  assert.equal(ars(0.1 + 0.2), 30);
});

test("bps redondea half-up y exige enteros", () => {
  assert.equal(bps(10_000, 500), 500);
  assert.equal(bps(1, 5000), 1);
  assert.equal(bps(999, 100), 10);
  assert.throws(() => bps(1.5, 100), RangeError);
});

test("breakdown: el vendedor cobra el 100% con comisión 0", () => {
  const b = breakdown(ars(100_000), ars(4_500));
  assert.equal(b.sellerPayout, ars(100_000));
  assert.equal(b.buyerProtection, ars(8_000));
  assert.equal(b.buyerTotal, ars(100_000) + ars(8_000) + ars(500) + ars(4_500));
  assert.equal(b.negativeMargin, false);
});

test("hallazgo: 5 % + $300 es inviable con estos costos supuestos (margen negativo en $100.000)", () => {
  const cheap = { ...DEFAULT_FEES, buyerProtectionBps: 500, fixedFee: ars(300) };
  assert.equal(breakdown(ars(100_000), ars(4_500), cheap).negativeMargin, true);
});

test("la suma de importes se conserva: comprador = vendedor + ingreso FLIP + envío", () => {
  for (const price of [ars(999), ars(12_345.67), ars(650_000)]) {
    const b = breakdown(price, ars(4_500));
    assert.equal(b.buyerTotal, b.sellerPayout + b.platformRevenue + b.shipping);
  }
});

test("breakdown: detecta margen negativo en operaciones baratas", () => {
  const b = breakdown(ars(10_000), ars(4_500), { ...DEFAULT_FEES, fixedFee: 0, buyerProtectionBps: 300 });
  assert.equal(b.negativeMargin, true);
  assert.ok(b.margin < 0);
});

test("breakdown: rechaza importes inválidos", () => {
  assert.throws(() => breakdown(-1, 0), RangeError);
  assert.throws(() => breakdown(10.5, 0), RangeError);
});

test("formatArs usa es-AR", () => {
  assert.match(formatArs(ars(150_000)), /150\.000/);
});
