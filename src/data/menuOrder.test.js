import { strict as assert } from "node:assert";
import { test } from "node:test";
import { sortCustomerMenu } from "./menuOrder.js";

const menu = [
  { id: "sold-new", available: false, is_new: true, sort_order: 0 },
  { id: "available", available: true, sort_order: 1 },
  { id: "sold", available: false, sort_order: 2 },
  { id: "available-new", available: true, is_new: true, sort_order: 3 },
];

test("moves sold-out products to the bottom by default, preserving each group's order", () => {
  assert.deepEqual(sortCustomerMenu(menu).map((item) => item.id), [
    "available", "available-new", "sold-new", "sold",
  ]);
  assert.deepEqual(menu.map((item) => item.id), [
    "sold-new", "available", "sold", "available-new",
  ]);
});

test("keeps the owner's order regardless of availability or new status", () => {
  assert.deepEqual(sortCustomerMenu([...menu].reverse(), "original").map((item) => item.id), [
    "sold-new", "available", "sold", "available-new",
  ]);
});

test("preserves input order for equal sort orders in both modes", () => {
  const tied = [
    { id: "first", available: true, sort_order: 0 },
    { id: "second", available: true, sort_order: 0 },
    { id: "third", available: false, sort_order: 0 },
  ];
  assert.deepEqual(sortCustomerMenu(tied, "bottom").map((item) => item.id), ["first", "second", "third"]);
  assert.deepEqual(sortCustomerMenu(tied, "original").map((item) => item.id), ["first", "second", "third"]);
});
