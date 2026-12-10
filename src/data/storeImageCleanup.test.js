import assert from "node:assert/strict";
import test from "node:test";
import { collectImageUrls, findRemovedStorePaths, storeImagePath } from "./storeImageCleanup.js";

const prefix = "https://x.supabase.co/storage/v1/object/public/store-images/";

test("only maps URLs inside the store-images bucket to storage paths", () => {
  assert.equal(storeImagePath(`${prefix}u1/a.webp`, prefix), "u1/a.webp");
  assert.equal(storeImagePath("https://drive.google.com/thumbnail?id=1", prefix), null);
  assert.equal(storeImagePath(`${prefix}../other/a.webp`, prefix), null);
});

test("finds only uploaded images that are no longer used anywhere", () => {
  const before = collectImageUrls(
    [{ image: `${prefix}u1/a.webp`, extra_images: [`${prefix}u1/b.webp`, "https://example.com/c.jpg"] }, { image: `${prefix}u1/shared.webp` }],
    { logo_url: `${prefix}u1/logo.webp`, category_images: { Toys: "/category-toys.svg" } },
  );
  const after = collectImageUrls(
    [{ image: `${prefix}u1/new.webp`, extra_images: [] }, { image: `${prefix}u1/shared.webp` }],
    { logo_url: `${prefix}u1/logo.webp`, category_images: {} },
  );
  assert.deepEqual(findRemovedStorePaths(before, after, prefix).sort(), ["u1/a.webp", "u1/b.webp"]);
});
