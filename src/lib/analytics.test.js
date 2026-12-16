import { test } from "node:test";
import { strict as assert } from "node:assert";
import { trackStoreView } from "./analytics.js";

test("records a store view without query parameters", () => {
  const previousWindow = globalThis.window;
  const dataLayer = [];
  globalThis.window = { dataLayer, location: { origin: "https://phquickserve.com" } };
  try {
    trackStoreView("/shop/manila/example");
    assert.deepEqual(dataLayer, [{
      event: "store_page_view",
      store_page_location: "https://phquickserve.com/shop/manila/example",
    }]);
  } finally {
    globalThis.window = previousWindow;
  }
});
