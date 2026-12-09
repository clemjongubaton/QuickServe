import { strict as assert } from "node:assert";
import { test } from "node:test";
import { formatOrderSummary, getMessengerPageUrl, getOrderItems } from "./messengerOrder.js";

test("accepts only direct HTTPS Messenger Page links", () => {
  assert.equal(getMessengerPageUrl(" https://m.me/My.Store/ "), "https://m.me/My.Store");
  for (const url of ["", "http://m.me/page", "https://m.me.evil.com/page", "https://m.me/page?ref=test", "https://m.me/", "https://m.me/page/extra", "javascript:alert(1)"]) {
    assert.equal(getMessengerPageUrl(url), "");
  }
});

test("builds a summary for selected available items using current prices", () => {
  const menu = [
    { id: "1", name: "Latte", price: 120, available: true },
    { id: "2", name: "Croissant", price: 90.5, available: true },
    { id: "3", name: "Sold out", price: 50, available: false },
  ];
  const items = getOrderItems(menu, { 1: 2, 2: 1, 3: 1, missing: 2 });
  assert.equal(formatOrderSummary("My Store", items), [
    "Hi! I'd like to order from My Store:",
    "",
    "2 x Latte - ₱240.00",
    "1 x Croissant - ₱90.50",
    "",
    "Estimated total: ₱330.50",
    "Please confirm availability and the final total. Thank you!",
  ].join("\n"));
  assert.deepEqual(getOrderItems(menu, { 1: 0, 2: -1, 3: 1 }), []);
});

test("calculates totals in centavos", () => {
  const summary = formatOrderSummary("Store", [{ name: "Item", price: 0.29, quantity: 50 }]);
  assert.match(summary, /50 x Item - ₱14\.50/);
  assert.match(summary, /Estimated total: ₱14\.50/);
});
