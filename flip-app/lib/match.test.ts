import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, type WantedSearch } from "./match.ts";

const s = (o: Partial<WantedSearch>): WantedSearch => ({
  id: "1", text: "nike air force", category: "any", maxBudget: 0, createdAt: 0, ...o,
});
const item = { title: "Zapatillas Nike Air Force 1", brand: "Nike", category: "Ropa" as const, price: 11_000_000 };

test("coincide por palabras clave sin importar tildes ni mayúsculas", () => {
  assert.equal(matches(s({ text: "NIKE air" }), item), true);
});
test("respeta el presupuesto", () => {
  assert.equal(matches(s({ maxBudget: 10_000_000 }), item), false);
  assert.equal(matches(s({ maxBudget: 12_000_000 }), item), true);
});
test("respeta la categoría", () => {
  assert.equal(matches(s({ category: "Tecnología" }), item), false);
});
test("una búsqueda vacía nunca coincide", () => {
  assert.equal(matches(s({ text: "  " }), item), false);
});
test("respeta la zona cuando se indica", () => {
  const withCity = { ...item, city: "Villa Crespo, CABA" };
  assert.equal(matches(s({ city: "crespo" }), withCity), true);
  assert.equal(matches(s({ city: "rosario" }), withCity), false);
});
