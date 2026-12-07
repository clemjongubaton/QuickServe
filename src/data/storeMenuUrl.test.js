import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createStoreMenuUrl } from "./storeMenuUrl.js";

test("builds the saved menu route for the current origin and base path", () => {
  assert.equal(
    createStoreMenuUrl("https://example.com", "/", "bar-and-cafe", "tarlac", "my-store"),
    "https://example.com/bar-and-cafe/tarlac/my-store",
  );
  assert.equal(
    createStoreMenuUrl("https://example.com:8443", "/quickserve/", "cafe", "manila", "coffee"),
    "https://example.com:8443/quickserve/cafe/manila/coffee",
  );
});

test("does not create a QR URL without a saved locale or slug", () => {
  assert.equal(createStoreMenuUrl("https://example.com", "/", "cafe", "", "coffee"), "");
  assert.equal(createStoreMenuUrl("https://example.com", "/", "cafe", "manila", ""), "");
});
