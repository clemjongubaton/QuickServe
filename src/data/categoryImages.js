export function getMenuItemCategoryImage(item, categoryImages = {}) {
  const categories = Array.isArray(item.categories) ? item.categories : [];
  const category = categories.find((name) => categoryImages?.[name]) || item.category;
  return categoryImages?.[category] || "";
}

export function getCategoriesWithoutImages(categories, categoryImages = {}) {
  return categories.filter((category) =>
    category !== "All" && (typeof categoryImages?.[category] !== "string" || !categoryImages[category].trim()),
  );
}

export function categorySettingsChanged(categories, categoryImages, savedCategories, savedImages) {
  return JSON.stringify(categories) !== JSON.stringify(savedCategories)
    || categories.some((category) => (categoryImages?.[category] || "") !== (savedImages?.[category] || ""));
}

export function getMissingImagesForSave(categories, categoryImages, savedCategories, savedImages, savingCategories) {
  if (!savingCategories && !categorySettingsChanged(categories, categoryImages, savedCategories, savedImages)) return [];
  return getCategoriesWithoutImages(categories, categoryImages);
}
