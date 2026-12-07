export function createStoreMenuUrl(origin, basePath, businessType, locale, slug) {
  if (!locale || !slug) return "";
  const baseUrl = new URL(basePath, origin).href.replace(/\/+$/, "");
  return `${baseUrl}/${businessType}/${locale}/${slug}`;
}
