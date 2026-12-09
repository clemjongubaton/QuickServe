import { getItemVariants } from "./menuVariants.js";

export function getMessengerPageUrl(value) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.hostname !== "m.me" || url.port || url.username || url.password
      || url.search || url.hash || !/^\/[a-zA-Z0-9._-]+\/?$/.test(url.pathname)) {
      return "";
    }
    return `https://m.me${url.pathname.replace(/\/$/, "")}`;
  } catch {
    return "";
  }
}

export function orderItemKey(itemId, variantId = null) {
  return JSON.stringify([String(itemId), variantId === null ? null : String(variantId)]);
}

export function getOrderItems(menu, quantities) {
  return menu.flatMap((item) => {
    if (!item.available) return [];
    const variants = getItemVariants(item);
    const choices = variants.length ? variants : [null];
    return choices.flatMap((variant) => {
      const quantity = quantities[orderItemKey(item.id, variant?.id ?? null)];
      if (!Number.isInteger(quantity) || quantity <= 0) return [];
      return [{ ...item, variant_name: variant?.name || "", price: variant ? variant.price : item.price, quantity }];
    });
  });
}

export function formatOrderSummary(storeName, items) {
  const lineTotal = (item) => Math.round(Number(item.price) * 100) * item.quantity;
  const total = items.reduce((sum, item) => sum + lineTotal(item), 0);
  return [
    `Hi! I'd like to order from ${storeName}:`,
    "",
    ...items.map((item) => `${item.quantity} x ${item.name}${item.variant_name ? ` (${item.variant_name})` : ""} - ₱${(lineTotal(item) / 100).toFixed(2)}`),
    "",
    `Estimated total: ₱${(total / 100).toFixed(2)}`,
    "Please confirm availability and the final total. Thank you!",
  ].join("\n");
}
