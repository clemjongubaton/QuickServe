export function storeImagePath(url, publicPrefix) {
  if (typeof url !== "string" || !url.startsWith(publicPrefix)) return null;
  const path = decodeURIComponent(url.slice(publicPrefix.length).split(/[?#]/)[0]);
  return path && !path.includes("..") ? path : null;
}

export function collectImageUrls(menuRows, cafe) {
  const urls = new Set();
  for (const row of menuRows || []) {
    if (row.image) urls.add(row.image);
    for (const url of Array.isArray(row.extra_images) ? row.extra_images : []) urls.add(url);
  }
  if (cafe?.logo_url) urls.add(cafe.logo_url);
  for (const url of Object.values(cafe?.category_images || {})) urls.add(url);
  return urls;
}

export function findRemovedStorePaths(before, after, publicPrefix) {
  return [...before]
    .filter((url) => !after.has(url))
    .map((url) => storeImagePath(url, publicPrefix))
    .filter(Boolean);
}
