import { initialCafe, initialMenu } from "./menu";
import { supabase } from "../lib/supabase";

const CAFES_KEY = "quickserve-cafes";
const OWNERS_KEY = "quickserve-owners";
const MENUS_KEY = "quickserve-menus";
const SESSION_KEY = "quickserve-owner-session";

export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function loadJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function hashPassword(password) {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function getCafes(initialCafes = []) {
  return loadJson(CAFES_KEY, initialCafes);
}

export function getMenus(initialMenus = {}) {
  return loadJson(MENUS_KEY, initialMenus);
}

export function getSession() {
  return loadJson(SESSION_KEY, null);
}

export function saveSession(session) {
  saveJson(SESSION_KEY, session);
}

export async function clearSession() {
  await supabase.auth.signOut();
  localStorage.removeItem(SESSION_KEY);
}

export async function registerCafe({ name, slug, description, email, password, primary_color, accent_color, background_color, logo_url, business_type, locale }) {
  const normalizedSlug = slugify(slug);
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedLocale = slugify(locale);

  if (!normalizedSlug) throw new Error("A valid store URL slug is required.");
  if (!normalizedLocale) throw new Error("A locale is required.");

  const { data: existingCafe } = await supabase
    .from("cafes")
    .select("id")
    .eq("slug", normalizedSlug)
    .eq("locale", normalizedLocale)
    .maybeSingle();

  if (existingCafe) throw new Error("That store URL is already taken.");

  let authData;
  const signUpResult = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
  });

  if (signUpResult.error) throw new Error(signUpResult.error.message);
  authData = signUpResult.data;

  if (!authData.session) {
    const signInResult = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (signInResult.error) {
      throw new Error("Account created, but confirmation or sign-in is required.");
    }

    authData = signInResult.data;
  }

  const { data: currentCafe } = await supabase
    .from("cafes")
    .select("*")
    .eq("owner_id", authData.user.id)
    .maybeSingle();

  if (currentCafe) {
    return { ownerId: authData.user.id, cafeId: currentCafe.id };
  }

  const { data: cafe, error } = await supabase.from("cafes").insert({
    owner_id: authData.user.id,
    name: name.trim(),
    slug: normalizedSlug,
    description: description.trim() || "Fresh food and great drinks.",
    primary_color,
    accent_color,
    background_color,
    logo_url: (logo_url || "").trim(),
    business_type: business_type || "cafe",
    locale: slugify(locale),
  }).select("*").single();

  if (error) throw new Error(error.message);

  return { ownerId: authData.user.id, cafeId: cafe.id };
}

export async function loginOwner(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw new Error(error.message);

  const { data: cafe, error: cafeError } = await supabase
    .from("cafes")
    .select("*")
    .eq("owner_id", data.user.id)
    .maybeSingle();

  if (cafeError) throw new Error(cafeError.message);
  if (!cafe) throw new Error("No store is registered for this account.");

  const session = { ownerId: data.user.id, cafeId: cafe.id };
  saveSession(session);
  return session;
}

export async function registerCafeInSupabase({ name, slug, description, email, password }) {
  const normalizedSlug = slugify(slug);
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
  });

  if (authError) throw new Error(authError.message);
  if (!authData.user) throw new Error("Check your email to confirm your account.");

  const { error } = await supabase.from("cafes").insert({
    owner_id: authData.user.id,
    name: name.trim(),
    slug: normalizedSlug,
    description: description.trim() || "Fresh food and great drinks.",
  });

  if (error) throw new Error(error.message);

  return {
    ownerId: authData.user.id,
  };
}

export async function logoutSupabase() {
  await supabase.auth.signOut();
}

export function initializeData() {
  if (!localStorage.getItem(CAFES_KEY)) {
    saveJson(CAFES_KEY, [initialCafe]);
  }

  if (!localStorage.getItem(MENUS_KEY)) {
    saveJson(MENUS_KEY, { [initialCafe.id]: initialMenu });
  }
}

export function normalizeImageUrl(value) {
  const url = value?.trim();
  if (!url) return "";

  try {
    const parsed = new URL(url);

    if (parsed.hostname === "drive.google.com") {
      let fileId = parsed.searchParams.get("id");

      if (!fileId) {
        const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
        if (match) fileId = match[1];
      }

      if (fileId) {
        return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`;
      }
    }

    return url;
  } catch {
    return url;
  }
}

export async function getCafeBySlug(slug, locale, businessType) {
  let query = supabase
    .from("cafes")
    .select("*")
    .eq("slug", slug);

  if (locale) query = query.eq("locale", locale);
  if (businessType) query = query.eq("business_type", businessType.replaceAll("-", "_"));

  const { data, error } = await query.maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getCafeMenu(cafeId) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("cafe_id", cafeId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map((item) => ({
    ...item,
    bestseller: Boolean(item.bestseller),
    recommended: Boolean(item.recommended),
  }));
}

export async function saveCafeMenu(cafeId, menu) {
  const rows = menu.map((item) => ({
    id: String(item.id),
    cafe_id: cafeId,
    name: item.name,
    category: item.category,
    categories: Array.isArray(item.categories) ? item.categories : (item.category ? [item.category] : []),
    description: item.description || "",
    price: Number(item.price),
    available: item.available,
    image: normalizeImageUrl(item.image),
    orientation: item.orientation || "portrait",
    sort_order: Number(item.sort_order || 0),
    bestseller: Boolean(item.bestseller),
    recommended: Boolean(item.recommended),
    is_new: Boolean(item.is_new ?? item.whats_new),
  }));

  const { error } = await supabase
    .from("menu_items")
    .upsert(rows, { onConflict: "id" });

  if (error) throw new Error(error.message);

  const ids = rows.map((item) => item.id);
  if (ids.length) {
    const { error: deleteError } = await supabase
      .from("menu_items")
      .delete()
      .eq("cafe_id", cafeId)
      .not("id", "in", `(${ids.join(",")})`);

    if (deleteError) throw new Error(deleteError.message);
  }
}

export async function getCafeById(cafeId) {
  const { data, error } = await supabase
    .from("cafes")
    .select("*")
    .eq("id", cafeId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getOwnerCafe(ownerId) {
  const { data, error } = await supabase
    .from("cafes")
    .select("*")
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateCafeProfile(cafeId, profile) {
  const { data, error } = await supabase
    .from("cafes")
    .update(profile)
    .eq("id", cafeId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function getThemedCategoryImage(category, categoryImage, theme = {}) {
  if (!categoryImage) return "";

  // Preset images are stored in public/ and should be used exactly as uploaded.
  if (/\/category-[^/?#]+\.svg(?:$|[?#])/i.test(categoryImage)) {
    return normalizeImageUrl(categoryImage);
  }

  // Custom/default category images can still use the generated themed fallback.
  const presetName = ({
    Coffee: "coffee",
    "Iced Coffee": "iced-coffee",
    "Hot Coffee": "hot-coffee",
    Frappe: "coffee",
    Milktea: "milktea",
    "Non-Coffee": "drink",
    Beverage: "drink",
    Alcohol: "drink",
    Smoothies: "drink",
    Milkshakes: "drink",
    Refreshments: "drink",
    Mocktails: "drink",
    Cocktails: "drink",
    Pastries: "pastry",
    Waffles: "pastry",
    Desserts: "pastry",
    Sandwiches: "pastry",
    Food: "food",
    Pasta: "food",
    "Add-ons": "food",
    Extra: "food",
    "Rice Meals": "food",
    "Combo Meals": "food",
    "All-Day Breakfast": "food",
    Appetizers: "food",
    Pizza: "food",
    Salad: "food",
    Promo: "promo",
    "What's New": "new",
  }[category]);

  if (!presetName) return normalizeImageUrl(categoryImage);

  const primary = theme.primary || "#173B30";
  const accent = theme.accent || "#E9C99A";

  let illustration = "";
  if (presetName === "coffee") illustration = `<path d="M190 130h210v145c0 55-45 100-100 100h-10c-55 0-100-45-100-100V130Z" fill="#fff"/><rect x="190" y="130" width="210" height="40" rx="20" fill="${primary}"/><path d="M400 170h35c55 0 55 95 0 95h-35" fill="none" stroke="#fff" stroke-width="28"/><path d="M215 130c-35-25-35-55 0-80M290 130c-35-25-35-55 0-80M365 130c-35-25-35-55 0-80" fill="none" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>`;
  else if (presetName === "pastry") illustration = `<ellipse cx="320" cy="330" rx="210" ry="35" fill="${accent}"/><path d="M170 300c20-120 280-120 300 0Z" fill="${accent}"/><path d="M220 275c55-70 110-70 165 0M170 300c85-35 215-35 300 0" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/><circle cx="320" cy="178" r="18" fill="${primary}"/>`;
  else if (presetName === "drink") illustration = `<path d="M220 100h200l-25 250H245Z" fill="#fff"/><path d="M238 155h164l-18 195H256Z" fill="${accent}"/><circle cx="280" cy="210" r="18" fill="#fff"/><circle cx="355" cy="260" r="24" fill="#fff"/><path d="M350 80l95-35" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>`;
  else if (presetName === "food") illustration = `<circle cx="320" cy="205" r="150" fill="#fff"/><circle cx="320" cy="205" r="118" fill="${accent}"/><path d="M240 205c45-70 115-70 160 0" fill="${primary}"/><circle cx="275" cy="175" r="18" fill="#fff"/><circle cx="360" cy="230" r="22" fill="#fff"/>`;
  else if (presetName === "promo") illustration = `<circle cx="320" cy="200" r="150" fill="${accent}"/><circle cx="320" cy="200" r="112" fill="${primary}"/><path d="m320 125 18 48 51 4-39 33 12 50-42-27-42 27 12-50-39-33 51-4Z" fill="#fff"/>`;
  else if (presetName === "iced-coffee") illustration = `<path d="M200 115h240l-30 260H230Z" fill="#fff"/><path d="M225 155h190l-25 220H250Z" fill="${accent}"/><g fill="#fff" opacity=".9"><rect x="255" y="180" width="55" height="55" rx="10"/><rect x="320" y="205" width="55" height="55" rx="10"/><rect x="270" y="270" width="55" height="55" rx="10"/></g><path d="M365 70l85-35" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>`;
  else if (presetName === "hot-coffee") illustration = `<path d="M185 145h235v150c0 55-45 100-100 100h-35c-55 0-100-45-100-100Z" fill="#fff"/><ellipse cx="302" cy="145" rx="118" ry="25" fill="${accent}"/><path d="M245 105c-35-25-35-55 0-80M305 105c-35-25-35-55 0-80M365 105c-35-25-35-55 0-80" fill="none" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>`;
  else if (presetName === "milktea") illustration = `<path d="M210 110h220l-28 250H238Z" fill="#fff"/><path d="M232 170h176l-22 190H254Z" fill="${accent}"/><ellipse cx="320" cy="110" rx="110" ry="26" fill="#fff"/><path d="M365 75l70-42" stroke="${accent}" stroke-width="16" stroke-linecap="round"/><g fill="${accent}"><circle cx="280" cy="315" r="17"/><circle cx="330" cy="330" r="17"/><circle cx="375" cy="305" r="17"/><circle cx="310" cy="270" r="15"/><circle cx="355" cy="245" r="15"/></g>`;
  else illustration = `<path d="M320 52l48 86 96 12-70 67 17 94-91-48-91 48 17-94-70-67 96-12Z" fill="${accent}"/><circle cx="320" cy="190" r="38" fill="${primary}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" rx="32" fill="${primary}"/>${illustration}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

initializeData();
