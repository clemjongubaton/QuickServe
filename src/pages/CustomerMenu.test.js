import { after, before, test } from "node:test";
import { strict as assert } from "node:assert";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

let server;
let CustomerMenu;
let MenuItemImage;

before(async () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  process.env.VITE_SUPABASE_URL ||= "https://example.supabase.co";
  process.env.VITE_SUPABASE_ANON_KEY ||= "test-public-key";
  server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  ({ default: CustomerMenu } = await server.ssrLoadModule("/src/pages/CustomerMenu.jsx"));
  ({ default: MenuItemImage } = await server.ssrLoadModule("/src/components/MenuItemImage.jsx"));
});

after(async () => {
  await server?.close();
  delete globalThis.localStorage;
});

test("renders a custom category image when an item has no image, without replacing item images", () => {
  const cafe = {
    name: "Test Store",
    categories: ["All", "Coffee"],
    category_images: { Coffee: "https://example.com/custom.png" },
  };
  const menu = [
    { id: "1", name: "Latte", category: "Coffee", categories: ["Coffee"], price: 100, available: true, image: "" },
    { id: "2", name: "Mocha", category: "Coffee", categories: ["Coffee"], price: 100, available: true, image: "https://example.com/item.png" },
  ];
  const html = renderToStaticMarkup(createElement(CustomerMenu, { cafe, menu }));
  assert.match(html, /src="https:\/\/example\.com\/custom\.png"[^>]*alt="Latte"/);
  assert.match(html, /src="https:\/\/example\.com\/item\.png"[^>]*alt="Mocha"/);
});

test("renders portrait and landscape images and the no-image placeholder consistently", () => {
  const image = (props) => renderToStaticMarkup(createElement(MenuItemImage, { available: true, alt: "Item", ...props }));
  assert.match(image({ src: "/photo.png", hasItemImage: true, orientation: "portrait" }), /object-contain[^"]*h-64/);
  assert.match(image({ src: "/photo.png", hasItemImage: true, orientation: "landscape" }), /object-cover[^"]*h-44/);
  assert.match(image({ src: "/category.svg", hasItemImage: false, orientation: "portrait" }), /object-scale-down[^"]*h-64/);
  assert.match(image({ src: "", orientation: "landscape" }), /h-44[^"]*bg-\[#E9E3D5\]/);
});
