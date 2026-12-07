export const DEFAULT_FONT = "Inter, system-ui, sans-serif";
export const GOOGLE_FONT_PREFIX = "google:";

export function getGoogleFontName(value) {
  if (!value?.startsWith(GOOGLE_FONT_PREFIX)) return null;
  return value.slice(GOOGLE_FONT_PREFIX.length).trim();
}

export function isValidGoogleFontName(name) {
  return name.length > 0 && name.length <= 100 && /^[\p{L}\p{N} .'-]+$/u.test(name);
}

export function getGoogleFontUrl(name) {
  const params = new URLSearchParams({ family: name, display: "swap" });
  return `https://fonts.googleapis.com/css2?${params}`;
}

export function getFontFamily(value) {
  const name = getGoogleFontName(value);
  if (name === null) return value || DEFAULT_FONT;
  return isValidGoogleFontName(name) ? `"${name}", sans-serif` : DEFAULT_FONT;
}
