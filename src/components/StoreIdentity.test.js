import { after, before, test } from "node:test";
import { strict as assert } from "node:assert";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

let server;
let StoreIdentity;

before(async () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  process.env.VITE_SUPABASE_URL ||= "https://example.supabase.co";
  process.env.VITE_SUPABASE_ANON_KEY ||= "test-public-key";
  server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  ({ default: StoreIdentity } = await server.ssrLoadModule("/src/components/StoreIdentity.jsx"));
});

after(async () => {
  await server?.close();
  delete globalThis.localStorage;
});

const cafe = { name: "Test Store", logo_url: "https://example.com/logo.png" };
const render = (overrides = {}, preview = false) => renderToStaticMarkup(
  createElement(StoreIdentity, { cafe: { ...cafe, ...overrides }, preview }),
);

test("shows the logo above the name by default and supports placing it below", () => {
  const above = render();
  const below = render({ logo_position: "below" });
  assert.ok(above.indexOf('<img') < above.indexOf("<h1"));
  assert.ok(below.indexOf("<h1") < below.indexOf('<img'));
});

test("independently hides the logo and the visible name", () => {
  const hiddenLogo = render({ show_logo: false });
  assert.doesNotMatch(hiddenLogo, /<img|lucide-coffee/);
  assert.match(hiddenLogo, /<h1 class="font-bold"/);

  const hiddenName = render({ show_store_name: false });
  assert.match(hiddenName, /<h1 class="sr-only"/);
  assert.match(hiddenName, /Test Store/);
  assert.match(hiddenName, /<img/);

  const hiddenBoth = render({ show_logo: false, show_store_name: false }, true);
  assert.doesNotMatch(hiddenBoth, /<img|lucide-coffee/);
  assert.match(hiddenBoth, /<p class="sr-only"/);
});

test("keeps the default icon for an empty logo URL unless the logo is hidden", () => {
  assert.match(render({ logo_url: "" }), /lucide-coffee/);
  assert.doesNotMatch(render({ logo_url: "", show_logo: false }), /lucide-coffee/);
});

test("removes the logo's bottom margin when the store name is hidden", () => {
  for (const options of [
    { logo_shape: "circle" },
    { logo_shape: "original" },
    { logo_shape: "fit" },
    { logo_url: "" },
  ]) {
    for (const logo_position of ["above", "below"]) {
      assert.match(render({ ...options, logo_position }), /\bmb-3\b/);
      const hidden = render({ ...options, logo_position, show_store_name: false });
      assert.doesNotMatch(hidden, /\bmb-3\b/);
      assert.match(hidden, /<h1 class="sr-only"/);
    }
  }
});

test("renders special characters in the store name", () => {
  assert.match(render({ name: "Café & Niño ☕" }), /Café &amp; Niño ☕/);
});
