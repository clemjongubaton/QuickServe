import { strict as assert } from "node:assert";
import { test } from "node:test";
import { moveMenuItem, sortCustomerMenu } from "./menuOrder.js";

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

test("moves an item to the target position regardless of new and sold-out flags", () => {
  const visible = sortCustomerMenu(menu, "original");
  const moved = moveMenuItem(menu, visible, "available-new", "sold");
  assert.deepEqual(moved.map((item) => item.id), ["sold-new", "available", "available-new", "sold"]);
  assert.deepEqual(moved.map((item) => item.sort_order), [0, 1, 2, 3]);
  assert.deepEqual(sortCustomerMenu(moved, "original").map((item) => item.id), moved.map((item) => item.id));
  assert.deepEqual(menu.map((item) => item.sort_order), [0, 1, 2, 3]);
});

test("moves among filtered items while preserving hidden items' positions", () => {
  const visible = [menu[1], menu[3]];
  const moved = moveMenuItem(menu, visible, "available-new", "available");
  assert.deepEqual(moved.map((item) => item.id), ["sold-new", "available-new", "sold", "available"]);
});

test("moves across multiple visible items in either direction", () => {
  const visible = sortCustomerMenu(menu, "original");
  assert.deepEqual(moveMenuItem(menu, visible, "sold-new", "available-new").map((item) => item.id), ["available", "sold", "available-new", "sold-new"]);
  assert.deepEqual(moveMenuItem(menu, visible, "available-new", "sold-new").map((item) => item.id), ["available-new", "sold-new", "available", "sold"]);
});

test("handles tied orders, unsorted input, and invalid drop targets", () => {
  const items = [
    { id: "last", sort_order: 2 },
    { id: "first", sort_order: 0 },
    { id: "second", sort_order: 0 },
  ];
  const visible = sortCustomerMenu(items, "original");
  assert.deepEqual(moveMenuItem(items, visible, "second", "first").map((item) => item.id), ["second", "first", "last"]);
  assert.equal(moveMenuItem(items, visible, "first", "first"), null);
  assert.equal(moveMenuItem(items, visible, "last", "missing"), null);
  assert.equal(moveMenuItem(items, visible, "missing", "first"), null);
});
