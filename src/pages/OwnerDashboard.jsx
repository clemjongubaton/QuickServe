import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Coffee, LogOut, ArrowUp, ArrowDown, ExternalLink } from "lucide-react";
import { getThemedCategoryImage, normalizeImageUrl, slugify, updateCafeProfile } from "../data/cafeStore";
import { useToast } from "../components/Toast";
import ThemedCategoryImage from "../components/ThemedCategoryImage";

const emptyForm = {
  name: "",
  category: "Coffee",
  description: "",
  price: "",
  image: "",
  orientation: "landscape",
  sort_order: 0,
  available: true,
  bestseller: false,
  recommended: false,
  is_new: false,
  categories: ["Coffee"],
};

const presetCategoryImages = {
  Coffee: `${import.meta.env.BASE_URL}category-iced-coffee.svg`,
  "Non-Coffee": `${import.meta.env.BASE_URL}category-beverage.svg`,
  Pastries: `${import.meta.env.BASE_URL}category-pastry.svg`,
  Promo: `${import.meta.env.BASE_URL}category-promo.svg`,
  "What's New": `${import.meta.env.BASE_URL}category-whatsnew.svg`,
  Food: `${import.meta.env.BASE_URL}category-food.svg`,
  Pasta: `${import.meta.env.BASE_URL}category-pasta.svg`,
  Beverage: `${import.meta.env.BASE_URL}category-beverage.svg`,
  Alcohol: `${import.meta.env.BASE_URL}category-alcohol.svg`,
  "Add-ons": `${import.meta.env.BASE_URL}category-addon.svg`,
  Extra: `${import.meta.env.BASE_URL}category-addon.svg`,
  Frappe: `${import.meta.env.BASE_URL}category-frappe.svg`,
  "Rice Meals": `${import.meta.env.BASE_URL}category-meal.svg`,
  "Combo Meals": `${import.meta.env.BASE_URL}category-meal.svg`,
  Sandwiches: `${import.meta.env.BASE_URL}category-burger.svg`,
  Waffles: `${import.meta.env.BASE_URL}category-pastry.svg`,
  Desserts: `${import.meta.env.BASE_URL}category-dessert.svg`,
  "Iced Coffee": `${import.meta.env.BASE_URL}category-iced-coffee.svg`,
  "Hot Coffee": `${import.meta.env.BASE_URL}category-hot-coffee.svg`,
  "All-Day Breakfast": `${import.meta.env.BASE_URL}category-meal.svg`,
  Appetizers: `${import.meta.env.BASE_URL}category-food.svg`,
  Pizza: `${import.meta.env.BASE_URL}category-pizza.svg`,
  Salad: `${import.meta.env.BASE_URL}category-salad.svg`,
  "Ice Cream": `${import.meta.env.BASE_URL}category-ice-cream.svg`,
  Noodles: `${import.meta.env.BASE_URL}category-noodles.svg`,
  Soda: `${import.meta.env.BASE_URL}category-soda.svg`,
};

export default function OwnerDashboard({
  menu,
  setMenu,
  cafe,
  setCafe,
  onLogout,
}) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [theme, setTheme] = useState({
    name: cafe.name || "",
    slug: cafe.slug || "",
    description: cafe.description || "",
    primary_color: cafe.primary_color || "#173B30",
    accent_color: cafe.accent_color || "#E9C99A",
    background_color: cafe.background_color || "#F7F4ED",
    logo_url: cafe.logo_url || "",
    business_type: cafe.business_type || "cafe",
    locale: cafe.locale || "",
    categories: cafe.categories || ["All", "Coffee", "Non-Coffee", "Pastries"],
    category_images: cafe.category_images || {},
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [categoryName, setCategoryName] = useState("");
  const [menuSearch, setMenuSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [highlightFilter, setHighlightFilter] = useState("All");
  const { showToast } = useToast();

  useEffect(() => {
    setTheme({
      name: cafe.name || "",
      slug: cafe.slug || "",
      description: cafe.description || "",
      primary_color: cafe.primary_color || "#173B30",
      accent_color: cafe.accent_color || "#E9C99A",
      background_color: cafe.background_color || "#F7F4ED",
      logo_url: cafe.logo_url || "",
      business_type: cafe.business_type || "cafe",
      locale: cafe.locale || "",
      categories: cafe.categories || ["All", "Coffee", "Non-Coffee", "Pastries"],
      category_images: cafe.category_images || {},
    });
  }, [cafe]);

  const updateField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const saveItem = (e) => {
    e.preventDefault();

    if (!form.categories.length) {
      window.alert("Select at least one menu category.");
      return;
    }

    if (editingId !== null) {
      setMenu(menu.map((item) =>
        item.id === editingId
          ? { ...form, id: editingId, price: Number(form.price), image: normalizeImageUrl(form.image) }
          : item
      ));
    } else {
      setMenu([
        ...menu,
        {
          ...form,
          id: Date.now(),
          price: Number(form.price),
          category: form.categories[0],
          image: normalizeImageUrl(form.image),
        },
      ]);
    }

    setForm({ ...emptyForm });
    setEditingId(null);
    showToast(editingId !== null ? "Menu item updated." : "Menu item saved.");
  };

  const editItem = (item) => {
    const categories = Array.isArray(item.categories)
      ? item.categories
      : (item.category ? [item.category] : []);

    setForm({
      ...item,
      categories,
      category: categories[0] || item.category || "",
      price: String(item.price),
    });
    setEditingId(item.id);
  };

  const deleteItem = (id) => {
    if (window.confirm("Delete this menu item?")) {
      setMenu(menu.filter((item) => item.id !== id));
      showToast("Menu item deleted.");
    }
  };

  const moveItem = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= menu.length) return;

    const arranged = [...menu];
    [arranged[index], arranged[targetIndex]] = [arranged[targetIndex], arranged[index]];

    setMenu(arranged.map((item, order) => ({
      ...item,
      sort_order: order,
    })));
  };

  const saveTheme = async () => {
    const normalizedSlug = slugify(theme.slug);
    if (!normalizedSlug) {
      window.alert("Cafe URL cannot be empty.");
      return;
    }

    try {
      const updatedCafe = await updateCafeProfile(cafe.id, {
        ...theme,
        name: theme.name.trim(),
        slug: normalizedSlug,
        description: theme.description.trim(),
        logo_url: (theme.logo_url || "").trim(),
        locale: slugify(theme.locale),
        categories: theme.categories,
      });
      setCafe(updatedCafe);
      showToast(activeTab === "categories" ? "Categories saved." : "Cafe profile saved.");
    } catch (error) {
      showToast(error.message || "Unable to save. Please try again.", "error");
    }
  };

  const addCategory = () => {
    const name = categoryName.trim();
    if (!name) return;

    const categories = theme.categories.filter((item) => item !== "All");
    if (categories.some((item) => item.toLowerCase() === name.toLowerCase())) return;

    setTheme({
      ...theme,
      categories: ["All", ...categories, name],
    });
    setCategoryName("");
    showToast("Category added.");
  };

  const removeCategory = (name) => {
    if (name === "All") {
      window.alert("The All category cannot be removed.");
      return;
    }

    const taggedItem = menu.find((item) => {
      const itemCategories = Array.isArray(item.categories)
        ? item.categories
        : (item.category ? [item.category] : []);

      return itemCategories.includes(name);
    });

    if (taggedItem) {
      window.alert(`Cannot remove "${name}" because "${taggedItem.name}" is tagged with it. Remove the tag from the item first.`);
      return;
    }

    setTheme({
      ...theme,
      categories: theme.categories.filter((item) => item !== name),
    });
    showToast("Category removed.");
  };

  const moveCategory = (index, direction) => {
    const targetIndex = index + direction;
    if (index === 0 || targetIndex === 0 || targetIndex >= theme.categories.length) return;

    const arranged = [...theme.categories];
    [arranged[index], arranged[targetIndex]] = [arranged[targetIndex], arranged[index]];
    setTheme({ ...theme, categories: arranged });
  };

  const toggleCategory = (category) => {
    const selected = form.categories.includes(category)
      ? form.categories.filter((item) => item !== category)
      : [...form.categories, category];

    setForm({
      ...form,
      categories: selected,
      category: selected[0] || category,
    });
  };

  const baseFilteredOwnerMenu = menu.filter((item) => {
    const itemCategories = Array.isArray(item.categories)
      ? item.categories
      : (item.category ? [item.category] : []);

    const matchesCategory =
      categoryFilter === "All" || itemCategories.includes(categoryFilter);
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const highlightedOwnerMenu = highlightFilter === "All"
    ? baseFilteredOwnerMenu
    : baseFilteredOwnerMenu.filter((item) => {
        if (highlightFilter === "New") return item.is_new;
        if (highlightFilter === "Bestseller") return item.bestseller;
        if (highlightFilter === "Recommended") return item.recommended;
        return false;
      });

  const filteredOwnerMenu = highlightedOwnerMenu.length > 0
    ? highlightedOwnerMenu
    : baseFilteredOwnerMenu;

  const orderedOwnerMenu = [...filteredOwnerMenu].sort((a, b) => {
    if (Boolean(a.is_new) !== Boolean(b.is_new)) return a.is_new ? -1 : 1;
    if (Boolean(a.available) !== Boolean(b.available)) return a.available ? -1 : 1;
    return Number(a.sort_order || 0) - Number(b.sort_order || 0);
  });

  const getItemImage = (item) => {
    if (item.image) return normalizeImageUrl(item.image);

    const itemCategories = Array.isArray(item.categories)
      ? item.categories
      : (item.category ? [item.category] : []);

    const fallbackCategory = item.category || itemCategories[0];
    const categoryImage = cafe.category_images?.[fallbackCategory]
      || theme.category_images?.[fallbackCategory];
    return categoryImage
      ? getThemedCategoryImage(fallbackCategory, categoryImage, {
          primary: cafe.primary_color || theme.primary_color,
          accent: cafe.accent_color || theme.accent_color,
          background: cafe.background_color || theme.background_color,
        })
      : "";
  };

  const openSavedCafe = () => {
    const locale = slugify(cafe.locale);
    const slug = slugify(cafe.slug);

    if (!locale || !slug) return;

    const baseUrl = `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/$/, "");
    window.open(`${baseUrl}/${slugify(cafe.business_type || "cafe")}/${locale}/${slug}`, "_blank", "noopener,noreferrer");
  };

  const highlightFilters = [
    "All",
    ...(menu.some((item) => item.is_new) ? ["New"] : []),
    "Bestseller",
    "Recommended",
  ];

  const businessTypeLabels = {
    cafe: "Cafe",
    restaurant: "Restaurant",
    bar: "Bar",
    bar_and_restaurant: "Bar and Restaurant",
    cafe_and_bar: "Cafe and Bar",
    bar_and_cafe: "Bar and Cafe",
  };

  const businessLabel = businessTypeLabels[theme.business_type] || businessTypeLabels[cafe.business_type] || "Business";

  return (
    <div className="min-h-screen text-[#263B32]" style={{ backgroundColor: cafe.background_color || "#F7F4ED" }}>
      <header className="text-white p-6" style={{ backgroundColor: cafe.primary_color || "#173B30" }}>
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <ThemedCategoryImage
              src={`${import.meta.env.BASE_URL}ph-quickserve-qs-monogram.svg`}
              alt="PH QuickServe"
              theme={{
                primary: cafe.primary_color || "#173B30",
                background: cafe.background_color || "#F7F4ED",
              }}
              className="h-10 w-10 rounded-lg object-contain p-1"
              style={{ backgroundColor: cafe.primary_color || "#173B30" }}
            />
            <h1 className="text-2xl font-bold">PH QuickServe</h1>
          </div>

          <div className="flex items-end justify-between mt-2">
            <p className="text-sm text-gray-300">Cafe Owner Dashboard</p>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-2 text-sm text-[#E9C99A]"
              >
                <LogOut size={16} /> Logout
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-5">
        <h2 className="text-2xl font-bold">{cafe.name}</h2>
        <p className="text-gray-500 mb-6">
          Manage your digital menu.
        </p>

        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-5 py-2 rounded-lg font-medium ${activeTab === "profile" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}
          >
            Owner's Profile
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`px-5 py-2 rounded-lg font-medium ${activeTab === "categories" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("menu")}
            className={`px-5 py-2 rounded-lg font-medium ${activeTab === "menu" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}
          >
            Menu Items
          </button>
        </div>

        {activeTab === "menu" ? (
          <form
            onSubmit={saveItem}
            className="bg-white rounded-2xl p-5 shadow-sm mb-8"
          >
            <h3 className="font-bold text-lg mb-4">
              {editingId !== null ? "Edit Menu Item" : "Add New Menu Item"}
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                name="name"
                placeholder="Product name"
                value={form.name}
                onChange={updateField}
                className="border rounded-lg p-3 w-full"
              />

              <div className="sm:col-span-2">
                <p className="mb-2 text-sm font-medium">Menu categories</p>
                <div className="flex flex-wrap gap-2">
                  {theme.categories.filter((category) => category !== "All" && category !== "What's New" && category !== "New").map((category) => (
                    <label key={category} className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${form.categories.includes(category) ? "bg-[#173B30] text-white border-[#173B30]" : "bg-white text-gray-700"}`}>
                      <input
                        type="checkbox"
                        checked={form.categories.includes(category)}
                        onChange={() => toggleCategory(category)}
                        className="mr-2"
                      />
                      {category}
                    </label>
                  ))}
                </div>
              </div>

              <input
                required
                type="number"
                min="0"
                step="0.01"
                name="price"
                placeholder="Price (PHP)"
                value={form.price}
                onChange={updateField}
                className="border rounded-lg p-3 w-full"
              />

              <input
                name="image"
                placeholder="Image URL (optional)"
                value={form.image}
                onChange={updateField}
                className="border rounded-lg p-3 w-full"
              />

              <textarea
                name="description"
                placeholder="Product description"
                value={form.description}
                onChange={updateField}
                className="border rounded-lg p-3 w-full sm:col-span-2"
              />

              <select
                name="orientation"
                value={form.orientation}
                onChange={updateField}
                className="border rounded-lg p-3 w-full bg-white"
              >
                <option value="landscape">Landscape image</option>
                <option value="portrait">Portrait image</option>
              </select>

              <input
                type="number"
                name="sort_order"
                min="0"
                step="1"
                placeholder="Menu order"
                value={form.sort_order}
                onChange={updateField}
                className="border rounded-lg p-3 w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-5 mt-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="available" checked={form.available} onChange={updateField} />
                Available for display
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" name="bestseller" checked={form.bestseller} onChange={updateField} />
                Bestseller
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" name="recommended" checked={form.recommended} onChange={updateField} />
                Recommended
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" name="is_new" checked={form.is_new} onChange={updateField} />
                New
              </label>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                type="submit"
                className="bg-[#173B30] text-white px-6 py-3 rounded-lg flex items-center gap-2"
              >
                <Plus size={18} />
                {editingId !== null ? "Update Item" : "Add Item"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setForm(emptyForm);
                    setEditingId(null);
                  }}
                  className="bg-gray-200 px-5 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : activeTab === "profile" ? (
          <section className="bg-white rounded-2xl p-5 shadow-sm mb-8">
            <h3 className="font-bold text-lg mb-4">Cafe Details & Appearance</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium">
                Cafe name
                <input type="text" value={theme.name} onChange={(event) => setTheme({ ...theme, name: event.target.value })} className="mt-2 h-12 w-full rounded-lg border px-3" />
              </label>
              <label className="text-sm font-medium">
                Cafe URL
                <div className="mt-2 flex h-12 items-center rounded-lg border overflow-hidden">
                  <span className="px-3 text-gray-400">/{slugify(theme.business_type || "cafe")}/{theme.locale}/</span>
                  <input type="text" value={theme.slug} onChange={(event) => setTheme({ ...theme, slug: slugify(event.target.value) })} className="h-full flex-1 px-3 outline-none" />
                  <button
                    type="button"
                    onClick={openSavedCafe}
                    disabled={!cafe.slug || !cafe.locale}
                    className="h-full border-l px-3 text-[#173B30] disabled:cursor-default disabled:opacity-40"
                    title="Open saved cafe menu in new tab"
                  >
                    <ExternalLink size={18} />
                  </button>
                </div>
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Cafe description
                <textarea value={theme.description} onChange={(event) => setTheme({ ...theme, description: event.target.value })} className="mt-2 min-h-20 w-full rounded-lg border p-3" />
              </label>
              <label className="text-sm font-medium">
                Primary color
                <div className="mt-2 flex gap-2">
                  <input type="color" value={theme.primary_color} onChange={(event) => setTheme({ ...theme, primary_color: event.target.value.toUpperCase() })} className="h-12 w-16 rounded-lg border cursor-pointer" />
                  <input
                    type="text"
                    value={theme.primary_color}
                    maxLength={7}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      if (/^#[0-9A-F]{0,6}$/.test(value)) setTheme({ ...theme, primary_color: value });
                    }}
                    onBlur={() => {
                      if (!/^#[0-9A-F]{6}$/.test(theme.primary_color)) setTheme({ ...theme, primary_color: cafe.primary_color || "#173B30" });
                    }}
                    className="h-12 flex-1 rounded-lg border px-3 font-mono"
                    placeholder="#173B30"
                  />
                </div>
              </label>
              <label className="text-sm font-medium">
                Accent color
                <div className="mt-2 flex gap-2">
                  <input type="color" value={theme.accent_color} onChange={(event) => setTheme({ ...theme, accent_color: event.target.value.toUpperCase() })} className="h-12 w-16 rounded-lg border cursor-pointer" />
                  <input
                    type="text"
                    value={theme.accent_color}
                    maxLength={7}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      if (/^#[0-9A-F]{0,6}$/.test(value)) setTheme({ ...theme, accent_color: value });
                    }}
                    onBlur={() => {
                      if (!/^#[0-9A-F]{6}$/.test(theme.accent_color)) setTheme({ ...theme, accent_color: cafe.accent_color || "#E9C99A" });
                    }}
                    className="h-12 flex-1 rounded-lg border px-3 font-mono"
                    placeholder="#E9C99A"
                  />
                </div>
              </label>
              <label className="text-sm font-medium">
                Background color
                <div className="mt-2 flex gap-2">
                  <input type="color" value={theme.background_color} onChange={(event) => setTheme({ ...theme, background_color: event.target.value.toUpperCase() })} className="h-12 w-16 rounded-lg border cursor-pointer" />
                  <input
                    type="text"
                    value={theme.background_color}
                    maxLength={7}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      if (/^#[0-9A-F]{0,6}$/.test(value)) setTheme({ ...theme, background_color: value });
                    }}
                    onBlur={() => {
                      if (!/^#[0-9A-F]{6}$/.test(theme.background_color)) setTheme({ ...theme, background_color: cafe.background_color || "#F7F4ED" });
                    }}
                    className="h-12 flex-1 rounded-lg border px-3 font-mono"
                    placeholder="#F7F4ED"
                  />
                </div>
              </label>
              <label className="text-sm font-medium">
                Business type
                <select value={theme.business_type} onChange={(event) => setTheme({ ...theme, business_type: event.target.value })} className="mt-2 h-12 w-full rounded-lg border bg-white px-3">
                  <option value="cafe">Cafe</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="bar">Bar</option>
                  <option value="bar_and_restaurant">Bar and Restaurant</option>
                  <option value="cafe_and_bar">Cafe and Bar</option>
                  <option value="bar_and_cafe">Bar and Cafe</option>
                </select>
              </label>
              <label className="text-sm font-medium">
                Locale
                <input type="text" value={theme.locale} onChange={(event) => setTheme({ ...theme, locale: slugify(event.target.value) })} className="mt-2 h-12 w-full rounded-lg border px-3" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Cafe logo URL
                <input type="url" value={theme.logo_url} onChange={(event) => setTheme({ ...theme, logo_url: event.target.value })} placeholder="https://example.com/logo.png" className="mt-2 h-12 w-full rounded-lg border px-3" />
              </label>
            </div>
            <button type="button" onClick={saveTheme} className="mt-5 bg-[#173B30] text-white px-6 py-3 rounded-lg">
              Save Details & Appearance
            </button>
          </section>
        ) : activeTab === "categories" ? (
          <section className="bg-white rounded-2xl p-5 shadow-sm mb-8">
            <h3 className="font-bold text-lg mb-4">Menu Categories</h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="New category name"
                className="border rounded-lg p-3 flex-1"
              />
              <button
                type="button"
                onClick={addCategory}
                className="bg-[#173B30] text-white px-4 py-3 rounded-lg flex items-center gap-2"
              >
                <Plus size={18} />
                Add Category
              </button>
            </div>

            <ul className="mt-4 space-y-2">
              {theme.categories.filter((category) => category !== "All").map((category, index) => (
                <li key={category} className="flex items-center gap-2 rounded-lg border p-2">
                  <div className="flex-1">
                    <span className="block text-sm font-medium">{category}</span>
                    <input
                      type="url"
                      value={theme.category_images?.[category] || ""}
                      onChange={(event) => setTheme({
                        ...theme,
                        category_images: {
                          ...theme.category_images,
                          [category]: event.target.value,
                        },
                      })}
                      placeholder="Preset or custom default image URL"
                      className="mt-1 h-9 w-full rounded border px-2 text-xs"
                    />

                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.entries(presetCategoryImages).map(([presetName, presetUrl]) => (
                        <button
                          key={presetName}
                          type="button"
                          onClick={() => setTheme({
                            ...theme,
                            category_images: {
                              ...theme.category_images,
                              [category]: presetUrl,
                            },
                          })}
                          className="rounded border bg-white px-2 py-1 text-[11px]"
                        >
                          {presetName}
                        </button>
                      ))}
                    </div>

                    {theme.category_images?.[category] && (
                      <ThemedCategoryImage
                        src={getThemedCategoryImage(category, theme.category_images[category], {
                          primary: theme.primary_color,
                          accent: theme.accent_color,
                          background: theme.background_color,
                        })}
                        theme={{
                          primary: theme.primary_color,
                          accent: theme.accent_color,
                          background: theme.background_color,
                        }}
                        alt=""
                        className="mt-2 h-16 w-24 rounded-lg border bg-white p-1 object-contain"
                      />
                    )}
                  </div>

                  <button type="button" onClick={() => moveCategory(index + 1, -1)} className="p-2 text-gray-500" title="Move category up"><ArrowUp size={16} /></button>
                  <button type="button" onClick={() => moveCategory(index + 1, 1)} className="p-2 text-gray-500" title="Move category down"><ArrowDown size={16} /></button>
                  <button type="button" onClick={() => removeCategory(category)} className="p-2 text-red-500" title="Remove category"><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={saveTheme}
              className="mt-5 bg-[#173B30] text-white px-6 py-3 rounded-lg"
            >
              Save Categories
            </button>
          </section>
        ) : null}

        {activeTab === "menu" && (
          <>
            <h3 className="text-xl font-bold mb-4">
              Menu Items ({filteredOwnerMenu.length}/{menu.length})
            </h3>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
              <input
                type="text"
                placeholder="Search menu items..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                className="border rounded-lg p-3 w-full"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border rounded-lg p-3 w-full bg-white"
              >
                <option value="All">All Categories</option>
                {theme.categories.filter((category) => category !== "All").map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {highlightFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setHighlightFilter(filter)}
                  className={`rounded-full border px-3 py-1 text-xs transition-all`}
                  style={filter === "Bestseller"
                    ? {
                        backgroundColor: "#F2C96D",
                        color: "#173B30",
                        borderColor: highlightFilter === filter ? "#173B30" : "#F2C96D",
                        boxShadow: highlightFilter === filter ? "0 0 0 2px #173B30 inset" : "none",
                      }
                    : filter === "Recommended"
                      ? {
                          backgroundColor: "#DDEADF",
                          color: "#173B30",
                          borderColor: highlightFilter === filter ? "#173B30" : "#DDEADF",
                          boxShadow: highlightFilter === filter ? "0 0 0 2px #173B30 inset" : "none",
                        }
                        : filter === "New"
                          ? {
                              backgroundColor: "#E1F5FE",
                              color: "#01579B",
                              borderColor: highlightFilter === filter ? "#01579B" : "#E1F5FE",
                              boxShadow: highlightFilter === filter ? "0 0 0 2px #01579B inset" : "none",
                            }
                          : {
                              backgroundColor: highlightFilter === filter ? "#173B30" : "#FFFFFF",
                              color: highlightFilter === filter ? "#FFFFFF" : "#263B32",
                              borderColor: highlightFilter === filter ? "#173B30" : "#D1D5DB",
                            }}
                >
                  {highlightFilter === filter ? "✓ " : ""}{filter}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredOwnerMenu.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  No menu items found. Adjust your search or category filter.
                </div>
              ) : (
                orderedOwnerMenu.map((item) => {
                  const index = menu.findIndex((menuItem) => menuItem.id === item.id);

                  return (
                    <div
                      key={item.id}
                      className="bg-white p-4 rounded-xl flex items-center gap-3"
                    >
                      {getItemImage(item) ? (
                        <ThemedCategoryImage
                          src={getItemImage(item)}
                          theme={{
                            primary: cafe.primary_color || theme.primary_color,
                            accent: cafe.accent_color || theme.accent_color,
                            background: cafe.background_color || theme.background_color,
                          }}
                          alt=""
                          className={`w-16 h-16 rounded-lg border bg-white p-1 ${item.image ? (item.orientation === "portrait" ? "object-contain" : "object-cover") : "object-scale-down"}`}
                        />
                      ) : (
                        <div className="w-16 h-16 bg-[#E9E3D5] rounded-lg flex items-center justify-center">
                          <Coffee />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold">
                          {item.name}
                          {item.bestseller && <span className="ml-2 rounded-full bg-[#F2C96D] px-2 py-0.5 text-[10px]">Bestseller</span>}
                          {item.recommended && <span className="ml-1 rounded-full bg-[#DDEADF] px-2 py-0.5 text-[10px]">Recommended</span>}
                          {item.is_new && <span className="ml-1 rounded-full bg-[#E1F5FE] px-2 py-0.5 text-[10px]">New</span>}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {(Array.isArray(item.categories) && item.categories.length
                            ? item.categories.join(" · ")
                            : item.category) + ` · ₱${Number(item.price).toFixed(2)}`}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => moveItem(index, -1)}
                          className="p-2 text-gray-500"
                          disabled={menu[0].id === item.id}
                          title="Move up"
                        >
                          <ArrowUp size={18} />
                        </button>

                        <button
                          onClick={() => moveItem(index, 1)}
                          className="p-2 text-gray-500"
                          disabled={menu[menu.length - 1].id === item.id}
                          title="Move down"
                        >
                          <ArrowDown size={18} />
                        </button>
                      </div>

                      <button
                        onClick={() => editItem(item)}
                        className="p-2 text-blue-600"
                        title="Edit"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteItem(item.id)}
                        className="p-2 text-red-500"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
