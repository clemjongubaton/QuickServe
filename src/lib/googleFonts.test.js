import { test } from "node:test";
import { strict as assert } from "node:assert";
import { DEFAULT_FONT, getFontFamily, getGoogleFontName, getGoogleFontUrl, isValidGoogleFontName } from "./googleFonts.js";

test("keeps existing font families and default intact", () => {
  assert.equal(getGoogleFontName("Georgia, serif"), null);
  assert.equal(getFontFamily("Georgia, serif"), "Georgia, serif");
  assert.equal(getFontFamily(null), DEFAULT_FONT);
});

test("formats a Google Font safely for CSS and the Google Fonts API", () => {
  const name = getGoogleFontName("google:  Playfair Display  ");
  assert.equal(name, "Playfair Display");
  assert.equal(getFontFamily("google:  Playfair Display  "), '"Playfair Display", sans-serif');
  const url = new URL(getGoogleFontUrl(name));
  assert.equal(url.origin, "https://fonts.googleapis.com");
  assert.equal(url.searchParams.get("family"), "Playfair Display");
  assert.equal(url.searchParams.get("display"), "swap");
});

test("rejects empty or unsafe Google Font names", () => {
  for (const name of ["", "Roboto:ital,wght@0,400", 'Roboto"; color: red', "a".repeat(101)]) {
    assert.equal(isValidGoogleFontName(name), false);
    assert.equal(getFontFamily(`google:${name}`), DEFAULT_FONT);
  }
  assert.equal(isValidGoogleFontName("Noto Sans JP"), true);
});
