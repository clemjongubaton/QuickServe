import { strict as assert } from "node:assert";
import { test } from "node:test";
import { getItemVariants, nextVariantId, normalizeVariants } from "./menuVariants.js";

test("normalizes variant names and prices while retaining identifiers", () => {
  const id = nextVariantId([]);
  assert.deepEqual(normalizeVariants([{ id, name: " Family ", price: "100.25" }]).variants, [
    { id, name: "Family", price: 100.25 },
  ]);
  assert.deepEqual(getItemVariants({}), []);
  assert.deepEqual(normalizeVariants([]).variants, []);
});

test("rejects empty or duplicate names and invalid variant prices", () => {
  const valid = { id: "one", name: "Family", price: "1" };
  for (const invalid of [
    { ...valid, name: "  " },
    { ...valid, price: "" },
    { ...valid, price: null },
    { ...valid, price: "-1" },
    { ...valid, price: "1.001" },
    { ...valid, price: "100000000" },
    { ...valid, price: "NaN" },
  ]) {
    assert.ok(normalizeVariants([invalid]).error);
  }
  assert.match(normalizeVariants([valid, { id: "two", name: " family ", price: "2" }]).error, /unique/);
  assert.match(normalizeVariants([valid, { ...valid, name: "Other" }]).error, /identifiers/);
});
