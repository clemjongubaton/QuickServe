export const MAX_EXTRA_IMAGES = 2;

export function getExtraImages(item) {
  return Array.isArray(item.extra_images) ? item.extra_images.filter((url) => typeof url === "string" && url.trim()) : [];
}

export function getItemImages(item) {
  return [item.image, ...getExtraImages(item)].filter((url) => typeof url === "string" && url.trim());
}

export function normalizeExtraImages(urls, normalizeUrl = (url) => url) {
  return urls
    .map((url) => normalizeUrl(typeof url === "string" ? url.trim() : ""))
    .filter(Boolean)
    .slice(0, MAX_EXTRA_IMAGES);
}
