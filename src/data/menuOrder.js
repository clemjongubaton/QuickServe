export function sortCustomerMenu(menu, soldOutDisplay) {
  return [...menu].sort((a, b) => {
    if (soldOutDisplay !== "original" && Boolean(a.available) !== Boolean(b.available)) {
      return a.available ? -1 : 1;
    }

    return Number(a.sort_order || 0) - Number(b.sort_order || 0);
  });
}

export function moveMenuItem(menu, visibleItems, itemId, targetId) {
  const visibleIndex = visibleItems.findIndex((item) => item.id === itemId);
  const targetIndex = visibleItems.findIndex((item) => item.id === targetId);
  if (visibleIndex < 0 || targetIndex < 0 || visibleIndex === targetIndex) return null;

  const arranged = sortCustomerMenu(menu, "original");
  const visibleIds = new Set(visibleItems.map((item) => item.id));
  const reordered = arranged.filter((item) => visibleIds.has(item.id));
  if (reordered.length !== visibleItems.length) return null;
  const from = reordered.findIndex((item) => item.id === itemId);
  const to = reordered.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0) return null;
  const [moved] = reordered.splice(from, 1);
  reordered.splice(to, 0, moved);

  let visiblePosition = 0;
  return arranged.map((item, index) => ({
    ...(visibleIds.has(item.id) ? reordered[visiblePosition++] : item),
    sort_order: index,
  }));
}
