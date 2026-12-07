export function sortCustomerMenu(menu, soldOutDisplay) {
  return [...menu].sort((a, b) => {
    if (soldOutDisplay !== "original" && Boolean(a.available) !== Boolean(b.available)) {
      return a.available ? -1 : 1;
    }
    return Number(a.sort_order || 0) - Number(b.sort_order || 0);
  });
}
