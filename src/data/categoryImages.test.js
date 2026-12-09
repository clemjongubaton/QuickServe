import { strict as assert } from "node:assert";
import { test } from "node:test";
import { categorySettingsChanged, getCategoriesWithoutImages, getMenuItemCategoryImage, getMissingImagesForSave } from "./categoryImages.js";

test("uses the first selected category with an image, including custom images", () => {
  const item = { category: "Coffee", categories: ["Tea", "Coffee"] };
  assert.equal(getMenuItemCategoryImage(item, {
    Tea: "https://example.com/tea.png",
    Coffee: "/category-iced-coffee.svg",
  }), "https://example.com/tea.png");
  assert.equal(getMenuItemCategoryImage(item, { Coffee: "/category-iced-coffee.svg" }), "/category-iced-coffee.svg");
});

test("supports legacy categories and missing images", () => {
  assert.equal(getMenuItemCategoryImage({ category: "Coffee" }, { Coffee: "https://example.com/coffee.png" }), "https://example.com/coffee.png");
  assert.equal(getMenuItemCategoryImage({ categories: ["Tea"] }, {}), "");
  assert.equal(getMenuItemCategoryImage({}, undefined), "");
  assert.equal(getMenuItemCategoryImage({ category: "Coffee" }, null), "");
});

test("requires an image for every category except All", () => {
  const categories = ["All", "Coffee", "Tea", "Pastries"];
  assert.deepEqual(getCategoriesWithoutImages(categories, { Coffee: "/category-coffee.svg", Tea: "   " }), ["Tea", "Pastries"]);
  assert.deepEqual(getCategoriesWithoutImages(["All"], {}), []);
  assert.deepEqual(getCategoriesWithoutImages(categories, { Coffee: "a", Tea: "b", Pastries: "c" }), []);
});

test("detects category changes without requiring old missing images for an unrelated profile save", () => {
  const saved = ["All", "Coffee", "Tea"];
  assert.equal(categorySettingsChanged(saved, {}, saved, null), false);
  assert.equal(categorySettingsChanged([...saved, "Cake"], {}, saved, {}), true);
  assert.equal(categorySettingsChanged(saved, { Coffee: "image" }, saved, {}), true);
  assert.equal(categorySettingsChanged(saved, { Coffee: "image" }, saved, { Coffee: "image", Removed: "old" }), false);
});

test("blocks category saves and changed categories when images are missing, but allows unrelated profile saves", () => {
  const saved = ["All", "Coffee"];
  assert.deepEqual(getMissingImagesForSave(saved, {}, saved, {}, true), ["Coffee"]);
  assert.deepEqual(getMissingImagesForSave(saved, {}, saved, {}, false), []);
  assert.deepEqual(getMissingImagesForSave([...saved, "Tea"], { Coffee: "image" }, saved, {}, false), ["Tea"]);
  assert.deepEqual(getMissingImagesForSave(saved, { Coffee: "image" }, saved, {}, true), []);
});
