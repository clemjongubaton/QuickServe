import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  getStoreNameSegments,
  isStoreNameStyled,
  rebaseStoreNameStyles,
  toggleStoreNameStyle,
  trimStoreNameStyles,
} from "./storeNameStyles.js";

test("existing names remain bold until selected text is toggled", () => {
  const name = "Coffee House";
  assert.deepEqual(getStoreNameSegments(name, null), [{ text: name, bold: true, italic: false }]);
  assert.equal(isStoreNameStyled(name, null, 0, 6, "bold"), true);
  const styles = toggleStoreNameStyle(name, null, 0, 6, "bold");
  assert.deepEqual(getStoreNameSegments(name, styles), [
    { text: "Coffee", bold: false, italic: false },
    { text: " House", bold: true, italic: false },
  ]);
  assert.equal(name, "Coffee House");
});

test("bold and italic can overlap and be independently toggled", () => {
  const name = "Coffee House";
  const italic = toggleStoreNameStyle(name, null, 0, 6, "italic");
  assert.deepEqual(getStoreNameSegments(name, italic), [
    { text: "Coffee", bold: true, italic: true },
    { text: " House", bold: true, italic: false },
  ]);
  const withoutBold = toggleStoreNameStyle(name, italic, 0, 6, "bold");
  assert.deepEqual(getStoreNameSegments(name, withoutBold)[0], { text: "Coffee", bold: false, italic: true });
  assert.equal(isStoreNameStyled(name, withoutBold, 0, 6, "italic"), true);
});

test("keeps formatting aligned when the name is edited", () => {
  const styles = [{ start: 5, end: 10, style: "italic" }];
  assert.deepEqual(rebaseStoreNameStyles("iced latte", "hot latte", styles), [
    { start: 4, end: 9, style: "italic" },
  ]);
  assert.deepEqual(rebaseStoreNameStyles("iced latte", "iced laXtte", styles), [
    { start: 5, end: 11, style: "italic" },
  ]);
  assert.deepEqual(rebaseStoreNameStyles("iced latte", "iced tea", styles), []);
  assert.equal(rebaseStoreNameStyles("old", "new", null), null);
});

test("aligns formatting with the trimmed store name on save", () => {
  assert.deepEqual(trimStoreNameStyles("  Cafe  ", [
    { start: 2, end: 6, style: "bold" },
    { start: 0, end: 8, style: "italic" },
  ]), [
    { start: 0, end: 4, style: "bold" },
    { start: 0, end: 4, style: "italic" },
  ]);
  assert.equal(trimStoreNameStyles("  Cafe  ", null), null);
});

test("preserves accented letters and special characters when styling a name", () => {
  const name = "Café & Niño ☕";
  const styles = toggleStoreNameStyle(name, null, 0, "Café".length, "italic");
  assert.deepEqual(getStoreNameSegments(name, styles), [
    { text: "Café", bold: true, italic: true },
    { text: " & Niño ☕", bold: true, italic: false },
  ]);
  const decomposed = "Cafe\u0301";
  assert.equal(getStoreNameSegments(decomposed, null).map((segment) => segment.text).join(""), decomposed);
});
