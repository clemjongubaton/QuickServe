import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Coffee, LogOut, ArrowUp, ArrowDown } from "lucide-react";
import { normalizeImageUrl, slugify, updateCafeProfile } from "../data/cafeStore";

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
  categories: ["Coffee"],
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
  });
  const [activeTab, setActiveTab] = useState("menu");
  const [categoryName, setCategoryName] = useState("");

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
  };

  const removeCategory = (name) => {
    if (["All", "Coffee", "Non-Coffee", "Pastries"].includes(name)) {
      if (!window.confirm(`Remove category "${name}"? Existing items keep this category.`)) return;
    }

    setTheme({
      ...theme,
      categories: theme.categories.filter((item) => item !== name),
    });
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

  return (
    <div className="min-h-screen text-[#263B32]" style={{ backgroundColor: cafe.background_color || "#F7F4ED" }}>
      <header className="text-white p-6" style={{ backgroundColor: cafe.primary_color || "#173B30" }}>
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <Coffee className="text-[#E9C99A]" />
            <h1 className="text-2xl font-bold">QuickServe</h1>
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
            onClick={() => setActiveTab("menu")}
            className={`px-5 py-2 rounded-lg font-medium ${activeTab === "menu" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}
          >
            Menu Items
          </button>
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
                  {theme.categories.filter((category) => category !== "All").map((category) => (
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
                  <span className="px-3 text-gray-400">/cafe/{theme.locale}/</span>
                  <input type="text" value={theme.slug} onChange={(event) => setTheme({ ...theme, slug: slugify(event.target.value) })} className="h-full flex-1 px-3 outline-none" />
                </div>
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Cafe description
                <textarea value={theme.description} onChange={(event) => setTheme({ ...theme, description: event.target.value })} className="mt-2 min-h-20 w-full rounded-lg border p-3" />
              </label>
              <label className="text-sm font-medium">
                Primary color
                <input type="color" value={theme.primary_color} onChange={(event) => setTheme({ ...theme, primary_color: event.target.value })} className="mt-2 h-12 w-full rounded-lg border cursor-pointer" />
              </label>
              <label className="text-sm font-medium">
                Accent color
                <input type="color" value={theme.accent_color} onChange={(event) => setTheme({ ...theme, accent_color: event.target.value })} className="mt-2 h-12 w-full rounded-lg border cursor-pointer" />
              </label>
              <label className="text-sm font-medium">
                Background color
                <input type="color" value={theme.background_color} onChange={(event) => setTheme({ ...theme, background_color: event.target.value })} className="mt-2 h-12 w-full rounded-lg border cursor-pointer" />
              </label>
              <label className="text-sm font-medium">
                Business type
                <select value={theme.business_type} onChange={(event) => setTheme({ ...theme, business_type: event.target.value })} className="mt-2 h-12 w-full rounded-lg border bg-white px-3">
                  <option value="cafe">Cafe</option>
                  <option value="restaurant">Restaurant</option>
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
                  <span className="flex-1 text-sm font-medium">{category}</span>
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
              Menu Items ({menu.length})
            </h3>

            <div className="space-y-3">
              {menu.map((item, index) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-xl flex items-center gap-3"
                >
                  {item.image ? (
                    <img
                      src={normalizeImageUrl(item.image)}
                      alt=""
                      className="w-14 h-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-[#E9E3D5] rounded-lg flex items-center justify-center">
                      <Coffee />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold">
                      {item.name}
                      {item.bestseller && <span className="ml-2 rounded-full bg-[#F2C96D] px-2 py-0.5 text-[10px]">Bestseller</span>}
                      {item.recommended && <span className="ml-1 rounded-full bg-[#DDEADF] px-2 py-0.5 text-[10px]">Recommended</span>}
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
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
