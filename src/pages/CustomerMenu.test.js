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

test("shows variant prices without ordering and requires a selection when ordering is enabled", () => {
  const cafe = { name: "Test Store", categories: ["All", "Food"] };
  const menu = [{
    id: "1", name: "Sisig", category: "Food", categories: ["Food"], price: 100, available: true,
    variants: [{ id: "family", name: "Family (12–15 pax)", price: 100 }, { id: "barkada", name: "Barkada", price: 200.5 }],
  }];
  const html = renderToStaticMarkup(createElement(CustomerMenu, { cafe, menu }));
  assert.match(html, /Family \(12–15 pax\)/);
  assert.match(html, /Barkada/);
  assert.match(html, /₱200\.50/);
  assert.doesNotMatch(html, /Choose a variant/);

  const orderHtml = renderToStaticMarkup(createElement(CustomerMenu, {
    cafe: { ...cafe, messenger_order_enabled: true, messenger_page_url: "https://m.me/store" }, menu,
  }));
  assert.match(orderHtml, /Choose a variant/);
  assert.match(orderHtml, /<option value="" selected="">Select a variant<\/option>/);
  assert.match(orderHtml, /<button[^>]*disabled=""[^>]*>Add to order<\/button>/);
});

test("shows only highlight filters used by at least one item", () => {
  const cafe = { name: "Test Store", categories: ["All", "Toys"] };
  const item = { id: "1", name: "Robot", category: "Toys", categories: ["Toys"], price: 100, available: true };
  const render = (menu) => renderToStaticMarkup(createElement(CustomerMenu, { cafe, menu }));
  const plain = render([item]);
  assert.doesNotMatch(plain, /aria-pressed/);
  assert.doesNotMatch(plain, /Bestseller|BEST SELLER|MUST TRY/i);
  const marked = render([{ ...item, bestseller: true }]);
  assert.match(marked, /aria-pressed/);
  assert.doesNotMatch(marked.replace(/<span[^>]*>[^<]*(BEST|Best)[^<]*<\/span>/g, ""), /MUST TRY/i);
});

test("shows an image gallery only for items with extra images", () => {
  const cafe = { name: "Test Store", categories: ["All", "Toys"] };
  const item = { id: "1", name: "Robot", category: "Toys", categories: ["Toys"], price: 100, available: true, image: "https://example.com/a.jpg" };
  const render = (menu) => renderToStaticMarkup(createElement(CustomerMenu, { cafe, menu }));
  assert.doesNotMatch(render([item]), /Image 1 of/);
  const gallery = render([{ ...item, extra_images: ["https://example.com/b.jpg"] }]);
  assert.match(gallery, /Image 2 of 2/);
  assert.match(gallery, /b\.jpg/);
});
