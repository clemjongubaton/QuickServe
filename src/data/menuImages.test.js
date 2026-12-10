import assert from "node:assert/strict";
import test from "node:test";
import { getItemImages, normalizeExtraImages } from "./menuImages.js";

test("builds a gallery from the cover and extra images, ignoring blanks", () => {
  assert.deepEqual(getItemImages({ image: "a", extra_images: ["", "b", " "] }), ["a", "b"]);
  assert.deepEqual(getItemImages({ image: "", extra_images: undefined }), []);
});

test("normalizes extra images, dropping blanks and capping at two", () => {
  assert.deepEqual(normalizeExtraImages([" a ", "", "b", "c"]), ["a", "b"]);
});
