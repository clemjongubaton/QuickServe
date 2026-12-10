import { initialCafe, initialMenu } from "./menu";
import { normalizeExtraImages } from "./menuImages";
import { supabase } from "../lib/supabase";
import { STORE_IMAGE_BUCKET } from "../lib/imageUpload";
import { collectImageUrls, findRemovedStorePaths } from "./storeImageCleanup";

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
        return `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`;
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

async function getUsedImageUrls(cafeId) {
  const [{ data: menuRows, error: menuError }, { data: cafe, error: cafeError }] = await Promise.all([
    supabase.from("menu_items").select("image, extra_images").eq("cafe_id", cafeId),
    supabase.from("cafes").select("logo_url, category_images").eq("id", cafeId).maybeSingle(),
  ]);
  if (menuError || cafeError) throw new Error((menuError || cafeError).message);
  return collectImageUrls(menuRows, cafe);
}

// Best effort: a cleanup failure must never fail a save that already succeeded.
async function removeUnusedStoreImages(cafeId, before) {
  try {
    const prefix = supabase.storage.from(STORE_IMAGE_BUCKET).getPublicUrl("").data.publicUrl;
    const paths = findRemovedStorePaths(before, await getUsedImageUrls(cafeId), prefix);
    if (paths.length) await supabase.storage.from(STORE_IMAGE_BUCKET).remove(paths);
  } catch {
    // Orphaned files only cost storage space.
  }
}

export async function saveCafeMenu(cafeId, menu) {
  const usedBefore = await getUsedImageUrls(cafeId).catch(() => null);
  const rows = menu.map((item) => ({
    id: String(item.id),
    cafe_id: cafeId,
    name: item.name,
    category: item.category,
    categories: Array.isArray(item.categories) ? item.categories : (item.category ? [item.category] : []),
    description: item.description || "",
    price: Number(item.price),
    variants: Array.isArray(item.variants) ? item.variants : [],
    available: item.available,
    image: normalizeImageUrl(item.image),
    extra_images: normalizeExtraImages(Array.isArray(item.extra_images) ? item.extra_images : [], normalizeImageUrl),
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

  if (usedBefore) await removeUnusedStoreImages(cafeId, usedBefore);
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
  const usedBefore = await getUsedImageUrls(cafeId).catch(() => null);
  const { data, error } = await supabase
    .from("cafes")
    .update(profile)
    .eq("id", cafeId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  if (usedBefore) await removeUnusedStoreImages(cafeId, usedBefore);
  return data;
}

initializeData();
