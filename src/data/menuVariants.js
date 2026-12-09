export function getItemVariants(item) {
  return Array.isArray(item.variants) ? item.variants : [];
}

export function normalizeVariants(variants) {
  const names = new Set();
  const ids = new Set();
  const normalized = [];
  for (const variant of variants) {
    const name = typeof variant.name === "string" ? variant.name.trim() : "";
    const id = typeof variant.id === "string" ? variant.id : "";
    const price = Number(variant.price);
    if (!name) return { error: "Enter a name for each variant." };
    if (names.has(name.toLocaleLowerCase())) return { error: "Variant names must be unique." };
    if (!id || ids.has(id)) return { error: "Variant identifiers must be unique." };
    if (!["string", "number"].includes(typeof variant.price) || String(variant.price).trim() === "" || !Number.isFinite(price) || price < 0
      || price > 99999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 1e-6) {
      return { error: "Enter a valid price for each variant." };
    }
    names.add(name.toLocaleLowerCase());
    ids.add(id);
    normalized.push({ id, name, price });
  }
  return { variants: normalized };
}

export function nextVariantId(variants) {
  const existing = new Set(variants.map((variant) => String(variant.id)));
  let id;
  do {
    id = `variant-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  } while (existing.has(id));
  return id;
}
