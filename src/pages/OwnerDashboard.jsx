import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Coffee, LogOut, ArrowUp, ArrowDown, ExternalLink } from "lucide-react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { normalizeImageUrl, slugify, updateCafeProfile } from "../data/cafeStore";
import { useToast } from "../components/Toast";
import ThemedCategoryImage from "../components/ThemedCategoryImage";
import StoreIdentity from "../components/StoreIdentity";
import CategoryImagePicker from "../components/CategoryImagePicker";
import MenuItemImage from "../components/MenuItemImage";
import SortableMenuRow from "../components/SortableMenuRow";
import ProductBadge from "../components/ProductBadge";
import FormattedDescription from "../components/FormattedDescription";
import DescriptionEditor from "../components/DescriptionEditor";
import HighlightFilter from "../components/HighlightFilter";
import { isStoreNameStyled, rebaseStoreNameStyles, toggleStoreNameStyle, trimStoreNameStyles } from "../data/storeNameStyles";
import { createStoreMenuUrl } from "../data/storeMenuUrl";
import { getMessengerPageUrl } from "../data/messengerOrder";
import { getMissingImagesForSave, getMenuItemCategoryImage } from "../data/categoryImages";
import { moveMenuItem, sortCustomerMenu } from "../data/menuOrder";
import { getItemVariants, nextVariantId, normalizeVariants } from "../data/menuVariants";
import { MAX_EXTRA_IMAGES, getExtraImages, normalizeExtraImages } from "../data/menuImages";
import ImageUploadButton from "../components/ImageUploadButton";
import StoreQrCode from "../components/StoreQrCode";
import { DEFAULT_FONT, GOOGLE_FONT_PREFIX, getFontFamily, getGoogleFontName } from "../lib/googleFonts";
import useGoogleFont from "../lib/useGoogleFont";

const emptyForm = {
  name: "",
  category: "Coffee",
  description: "",
  price: "",
  variants: [],
  image: "",
  extra_images: [],
  orientation: "portrait",
  sort_order: 0,
  available: true,
  bestseller: false,
  recommended: false,
  is_new: false,
  categories: ["Coffee"],
};

const defaultAllergenInformation = "Please inform our staff if you have any food allergies or dietary restrictions. Some products may contain or come into contact with allergens. Please ask our staff for specific ingredient and allergen information.";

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
  Flowers: `${import.meta.env.BASE_URL}category-flowers.svg`,
  Tools: `${import.meta.env.BASE_URL}category-tools.svg`,
  Book: `${import.meta.env.BASE_URL}category-book.svg`,
  "Trading Card": `${import.meta.env.BASE_URL}category-trading-card.svg`,
  "Jigsaw Puzzle": `${import.meta.env.BASE_URL}category-jigsaw.svg`,
  Clothes: `${import.meta.env.BASE_URL}category-clothes.svg`,
  Towel: `${import.meta.env.BASE_URL}category-towel.svg`,
  Sanitizer: `${import.meta.env.BASE_URL}category-sanitizer.svg`,
  Laptop: `${import.meta.env.BASE_URL}category-laptop.svg`,
  Gadgets: `${import.meta.env.BASE_URL}category-gadgets.svg`,
  Milk: `${import.meta.env.BASE_URL}category-milk.svg`,
  Gravel: `${import.meta.env.BASE_URL}category-gravel.svg`,
  Sand: `${import.meta.env.BASE_URL}category-sand.svg`,
  Toys: `${import.meta.env.BASE_URL}category-toys.svg`,
};

function FontSelector({ label, value, onChange, status }) {
  const googleName = getGoogleFontName(value);

  return (
    <div className="text-sm font-medium">
      <label>
        {label}
        <select
          value={googleName === null ? value : GOOGLE_FONT_PREFIX}
          onChange={(event) => onChange(event.target.value)}
          className="mt-2 h-12 w-full rounded-lg border bg-white px-3"
        >
          <option value={DEFAULT_FONT}>Inter</option>
          <option value="Arial, sans-serif">Arial</option>
          <option value="Georgia, serif">Georgia</option>
          <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
          <option value="Courier New, monospace">Courier New</option>
          <option value={GOOGLE_FONT_PREFIX}>Google Fonts</option>
        </select>
      </label>
      {googleName !== null && (
        <label className="mt-3 block">
          Google Font name
          <input
            type="text"
            value={value.slice(GOOGLE_FONT_PREFIX.length)}
            onChange={(event) => onChange(GOOGLE_FONT_PREFIX + event.target.value)}
            placeholder="e.g. Roboto"
            maxLength={100}
            className="mt-2 h-12 w-full rounded-lg border px-3"
          />
          <span className="mt-1 block text-xs text-gray-500">
            Enter the exact name from{" "}
            <a href="https://fonts.google.com/" target="_blank" rel="noreferrer" className="underline">Google Fonts</a>.
          </span>
          {status === "loading" && <span className="mt-1 block text-xs">Loading font...</span>}
          {status === "invalid" && <span role="alert" className="mt-1 block text-xs text-red-600">Enter a valid Google Font name.</span>}
          {status === "error" && <span role="alert" className="mt-1 block text-xs text-red-600">Font could not be loaded. Check its name and your connection.</span>}
        </label>
      )}
    </div>
  );
}

export default function OwnerDashboard({
  menu,
  setMenu,
  cafe,
  setCafe,
  onLogout,
}) {
  const firstCategory = (cafe.categories || []).find((name) => name !== "All");
  const defaultCategoryFields = firstCategory ? { category: firstCategory, categories: [firstCategory] } : {};

  const [form, setForm] = useState({ ...emptyForm, ...defaultCategoryFields });
  const [editingId, setEditingId] = useState(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState("");
  const storeNameRef = useRef(null);
  const [nameSelection, setNameSelection] = useState({ start: 0, end: 0 });
  const [theme, setTheme] = useState({
    name: cafe.name || "",
    slug: cafe.slug || "",
    description: cafe.description || "",
    primary_color: cafe.primary_color || "#173B30",
    accent_color: cafe.accent_color || "#E9C99A",
    background_color: cafe.background_color || "#F7F4ED",
    logo_url: cafe.logo_url || "",
    show_logo: cafe.show_logo ?? true,
    show_store_name: cafe.show_store_name ?? true,
    logo_position: cafe.logo_position || "above",
    store_name_font_family: cafe.store_name_font_family || "Inter, system-ui, sans-serif",
    store_name_font_size: Number(cafe.store_name_font_size) || 30,
    store_name_font_color: cafe.store_name_font_color || "#FFFFFF",
    store_name_styles: cafe.store_name_styles ?? null,
    description_font_family: cafe.description_font_family || "Inter, system-ui, sans-serif",
    description_font_size: Number(cafe.description_font_size) || 14,
    description_font_color: cafe.description_font_color || "#D1D5DB",
    logo_size: Number(cafe.logo_size) || 80,
    logo_shape: cafe.logo_shape || "circle",
    sold_out_display: cafe.sold_out_display || "bottom",
    allergen_information_enabled: cafe.allergen_information_enabled ?? false,
    allergen_information_title: cafe.allergen_information_title ?? "Allergen Information",
    allergen_information: cafe.allergen_information ?? defaultAllergenInformation,
    messenger_order_enabled: cafe.messenger_order_enabled ?? false,
    messenger_page_url: cafe.messenger_page_url ?? "",
    business_type: cafe.business_type || "cafe",
    locale: cafe.locale || "",
    categories: cafe.categories || ["All", "Coffee", "Non-Coffee", "Pastries"],
    category_images: cafe.category_images || {},
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [menuTab, setMenuTab] = useState("list");
  const [movingItem, setMovingItem] = useState(false);
  const dragSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const [categoryName, setCategoryName] = useState("");
  const [imagePickerCategory, setImagePickerCategory] = useState(null);
  const [menuSearch, setMenuSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [highlightFilter, setHighlightFilter] = useState("All");
  const { showToast } = useToast();
  const storeNameFontStatus = useGoogleFont(theme.store_name_font_family);
  const descriptionFontStatus = useGoogleFont(theme.description_font_family);

  useEffect(() => {
    setTheme({
      name: cafe.name || "",
      slug: cafe.slug || "",
      description: cafe.description || "",
      primary_color: cafe.primary_color || "#173B30",
      accent_color: cafe.accent_color || "#E9C99A",
      background_color: cafe.background_color || "#F7F4ED",
      logo_url: cafe.logo_url || "",
      show_logo: cafe.show_logo ?? true,
      show_store_name: cafe.show_store_name ?? true,
      logo_position: cafe.logo_position || "above",
      store_name_font_family: cafe.store_name_font_family || "Inter, system-ui, sans-serif",
      store_name_font_size: Number(cafe.store_name_font_size) || 30,
      store_name_font_color: cafe.store_name_font_color || "#FFFFFF",
      store_name_styles: cafe.store_name_styles ?? null,
      description_font_family: cafe.description_font_family || "Inter, system-ui, sans-serif",
      description_font_size: Number(cafe.description_font_size) || 14,
      description_font_color: cafe.description_font_color || "#D1D5DB",
      logo_size: Number(cafe.logo_size) || 80,
      logo_shape: cafe.logo_shape || "circle",
      sold_out_display: cafe.sold_out_display || "bottom",
      allergen_information_enabled: cafe.allergen_information_enabled ?? false,
      allergen_information_title: cafe.allergen_information_title ?? "Allergen Information",
      allergen_information: cafe.allergen_information ?? defaultAllergenInformation,
      messenger_order_enabled: cafe.messenger_order_enabled ?? false,
      messenger_page_url: cafe.messenger_page_url ?? "",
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

    const result = normalizeVariants(form.variants);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    const variants = result.variants;
    const extraImages = normalizeExtraImages(form.extra_images, normalizeImageUrl);
    const price = variants.length ? Math.min(...variants.map((variant) => variant.price)) : Number(form.price);

    if (editingId !== null) {
      setMenu(menu.map((item) =>
        item.id === editingId
          ? { ...form, id: editingId, price, variants, image: normalizeImageUrl(form.image), extra_images: extraImages }
          : item
      ));
    } else {
      setMenu([
        ...menu,
        {
          ...form,
          id: Date.now(),
          price,
          variants,
          category: form.categories[0],
          image: normalizeImageUrl(form.image),
          extra_images: extraImages,
        },
      ]);
    }

    setForm({ ...emptyForm, ...defaultCategoryFields });
    setEditingId(null);
    setMenuTab("list");
    showToast(editingId !== null ? "Menu item updated." : "Menu item saved.");
  };

  const editItem = (item) => {
    if (editingId === item.id) {
      setMenuTab("form");
      return;
    }

    const emptyItem = { ...emptyForm, ...defaultCategoryFields };
    const hasDraft = editingId !== null || Object.keys(emptyForm).some((key) =>
      JSON.stringify(form[key]) !== JSON.stringify(emptyItem[key]),
    );
    if (hasDraft && !window.confirm("Discard your current item draft and edit this item?")) return;

    const categories = Array.isArray(item.categories)
      ? item.categories
      : (item.category ? [item.category] : []);

    setForm({
      ...item,
      categories,
      category: categories[0] || item.category || "",
      price: String(item.price),
      extra_images: getExtraImages(item),
      variants: getItemVariants(item).map((variant) => ({ ...variant, price: String(variant.price) })),
    });
    setEditingId(item.id);
    setMenuTab("form");
  };

  const deleteItem = (id) => {
    if (window.confirm("Delete this menu item?")) {
      setMenu(menu.filter((item) => item.id !== id));
      if (editingId === id) {
        setForm({ ...emptyForm, ...defaultCategoryFields });
        setEditingId(null);
      }
      showToast("Menu item deleted.");
    }
  };

  const moveItem = async ({ active, over }) => {
    if (!over) return;
    const arranged = moveMenuItem(menu, orderedOwnerMenu, active.id, over.id);
    if (!arranged || movingItem) return;
    setMovingItem(true);
    try {
      await setMenu(arranged);
    } finally {
      setMovingItem(false);
    }
  };

  const saveTheme = async () => {
    const missingImages = getMissingImagesForSave(
      theme.categories,
      theme.category_images,
      cafe.categories || ["All", "Coffee", "Non-Coffee", "Pastries"],
      cafe.category_images,
      activeTab === "categories",
    );
    if (missingImages.length) {
      setActiveTab("categories");
      showToast(`Choose a default image for: ${missingImages.join(", ")}.`, "error");
      return;
    }

    const normalizedSlug = slugify(theme.slug);
    if (!normalizedSlug) {
      window.alert("Store URL cannot be empty.");
      return;
    }
    if (theme.allergen_information_enabled && !theme.allergen_information.trim()) {
      showToast("Enter allergen information or disable it before saving.", "error");
      return;
    }
    if (theme.allergen_information_enabled && !theme.allergen_information_title.trim()) {
      showToast("Enter an allergen information title or disable it before saving.", "error");
      return;
    }
    const messengerPageUrl = getMessengerPageUrl(theme.messenger_page_url);
    if ((theme.messenger_order_enabled || theme.messenger_page_url.trim()) && !messengerPageUrl) {
      showToast("Enter a valid Facebook Page link, such as https://m.me/YourPage.", "error");
      return;
    }
    if ((theme.store_name_font_family !== (cafe.store_name_font_family || DEFAULT_FONT) && storeNameFontStatus !== "loaded")
      || (theme.description_font_family !== (cafe.description_font_family || DEFAULT_FONT) && descriptionFontStatus !== "loaded")) {
      showToast("Check that both Google Fonts have loaded before saving.", "error");
      return;
    }

    try {
      const updatedCafe = await updateCafeProfile(cafe.id, {
        ...theme,
        name: theme.name.trim(),
        store_name_styles: trimStoreNameStyles(theme.name, theme.store_name_styles),
        slug: normalizedSlug,
        description: theme.description.trim(),
        logo_url: (theme.logo_url || "").trim(),
        messenger_page_url: messengerPageUrl,
        locale: slugify(theme.locale),
        categories: theme.categories,
      });
      setCafe(updatedCafe);
      showToast(activeTab === "categories" ? "Categories saved." : "Store profile saved.");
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

  const orderedOwnerMenu = sortCustomerMenu(filteredOwnerMenu, "original");

  const getItemImage = (item) => {
    if (item.image) return normalizeImageUrl(item.image);
    return normalizeImageUrl(getMenuItemCategoryImage(item, theme.category_images));
  };
  const itemImageUrl = normalizeImageUrl(form.image);
  const previewImageUrl = itemImageUrl || normalizeImageUrl(getMenuItemCategoryImage(form, cafe.category_images));

  const savedStoreUrl = createStoreMenuUrl(
    window.location.origin,
    import.meta.env.BASE_URL,
    slugify(cafe.business_type || "cafe"),
    slugify(cafe.locale || ""),
    slugify(cafe.slug || ""),
  );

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
    store: "Store",
    shop: "Shop",
    hobby_shop: "Hobby Shop",
  };

  const businessLabel = businessTypeLabels[theme.business_type] || businessTypeLabels[cafe.business_type] || "Business";

  return (
    <div className="owner-dashboard min-h-screen bg-[#F7F4ED] text-[#263B32]">
      <header className="bg-[#173B30] p-6 text-white">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <ThemedCategoryImage
              src={`${import.meta.env.BASE_URL}ph-quickserve-qs-monogram.svg`}
              alt=""
              theme={{ primary: "#173B30", background: "#FFFFFF" }}
              className="h-10 w-10 shrink-0 rounded-lg bg-[#173B30] object-contain p-1"
            />
            <div>
              <h1 className="text-2xl font-bold">PH QuickServe</h1>
              <p className="text-sm text-gray-300">Store Owner Dashboard</p>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex shrink-0 items-center gap-2 text-sm text-[#E9C99A]"
            >
              <LogOut size={16} /> Logout
            </button>
          )}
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

        {activeTab === "menu" && (
          <div role="group" aria-label="Menu item views" className="mb-5 flex flex-wrap gap-2">
            <button type="button" aria-pressed={menuTab === "list"} onClick={() => setMenuTab("list")} className={`rounded-lg px-4 py-2 text-sm font-medium ${menuTab === "list" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}>
              Menu List
            </button>
            <button type="button" aria-pressed={menuTab === "form"} onClick={() => setMenuTab("form")} disabled={movingItem} className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-40 ${menuTab === "form" ? "bg-[#173B30] text-white" : "bg-white text-[#263B32]"}`}>
              {editingId !== null ? "Edit Item" : "Add Item"}
            </button>
          </div>
        )}

        {activeTab === "menu" && menuTab === "form" ? (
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

              {form.variants.length === 0 && (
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
              )}

              <div className="space-y-2">
                <input
                  name="image"
                  placeholder="Image URL (optional)"
                  value={form.image}
                  onChange={updateField}
                  className="border rounded-lg p-3 w-full"
                />
                <ImageUploadButton label="Or upload an image" onUploaded={(url) => setForm((current) => ({ ...current, image: url }))} />
              </div>

              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">More images (optional, up to {MAX_EXTRA_IMAGES})</legend>
                <p className="text-xs text-gray-500">Customers can swipe through these after the main image.</p>
                <div className="mt-3 space-y-2">
                  {form.extra_images.map((url, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="url"
                        aria-label={`Extra image ${index + 1} URL`}
                        value={url}
                        onChange={(event) => {
                          const value = event.target.value;
                          setForm((current) => ({ ...current, extra_images: current.extra_images.map((entry, i) => i === index ? value : entry) }));
                        }}
                        placeholder="Image URL"
                        className="h-11 min-w-0 flex-1 rounded-lg border px-3 text-sm"
                      />
                      <button type="button" onClick={() => setForm((current) => ({ ...current, extra_images: current.extra_images.filter((_, i) => i !== index) }))} aria-label={`Remove extra image ${index + 1}`} className="h-11 rounded-lg border px-3 text-sm text-red-600">Remove</button>
                    </div>
                  ))}
                </div>
                {form.extra_images.length < MAX_EXTRA_IMAGES && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setForm((current) => ({ ...current, extra_images: [...current.extra_images, ""] }))} className="rounded-lg border px-3 py-2 text-sm font-medium">Add image URL</button>
                    <ImageUploadButton label="Upload another image" onUploaded={(url) => setForm((current) => ({ ...current, extra_images: [...current.extra_images.filter(Boolean), url].slice(0, MAX_EXTRA_IMAGES) }))} />
                  </div>
                )}
              </fieldset>

              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Variants (optional)</legend>
                <p className="text-xs text-gray-500">Add sizes or options with their own prices, such as Family (12–15 pax).</p>
                <div className="mt-3 space-y-3">
                  {form.variants.map((variant, index) => (
                    <div key={variant.id} className="flex flex-wrap items-end gap-2">
                      <label className="min-w-[10rem] flex-1 text-sm font-medium">
                        Variant name
                        <input
                          required
                          value={variant.name}
                          onChange={(event) => {
                            const value = event.target.value;
                            setForm((current) => ({ ...current, variants: current.variants.map((entry) => entry.id === variant.id ? { ...entry, name: value } : entry) }));
                          }}
                          placeholder="e.g. Family (12–15 pax)"
                          className="mt-1 h-11 w-full rounded-lg border px-3 font-normal"
                        />
                      </label>
                      <label className="w-32 text-sm font-medium">
                        Price (PHP)
                        <input
                          required
                          type="number"
                          min="0"
                          max="99999999.99"
                          step="0.01"
                          value={variant.price}
                          onChange={(event) => {
                            const value = event.target.value;
                            setForm((current) => ({ ...current, variants: current.variants.map((entry) => entry.id === variant.id ? { ...entry, price: value } : entry) }));
                          }}
                          className="mt-1 h-11 w-full rounded-lg border px-3 font-normal"
                        />
                      </label>
                      <button type="button" onClick={() => setForm((current) => ({ ...current, variants: current.variants.filter((entry) => entry.id !== variant.id) }))} aria-label={`Remove variant ${variant.name || index + 1}`} className="h-11 rounded-lg border px-3 text-sm text-red-600">Remove</button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => {
                  const id = nextVariantId(form.variants);
                  setForm((current) => ({ ...current, variants: [...current.variants, { id, name: "", price: "" }] }));
                }} className="mt-3 rounded-lg border px-3 py-2 text-sm font-medium">Add variant</button>
              </fieldset>

              <DescriptionEditor
                id="product-description"
                label="Product description"
                value={form.description}
                onChange={(description) => setForm((current) => ({ ...current, description }))}
                className="sm:col-span-2"
              />

              <div>
                <label className="block text-sm font-medium">
                  Image orientation
                  <select
                    name="orientation"
                    value={form.orientation}
                    onChange={updateField}
                    className="mt-2 block h-10 w-44 max-w-full rounded-lg border bg-white px-3 text-sm font-normal"
                  >
                    <option value="landscape">Landscape</option>
                    <option value="portrait">Portrait</option>
                  </select>
                </label>
                <p className="mt-4 text-sm font-medium">Image preview</p>
                <div className="mt-2 w-full max-w-xs overflow-hidden rounded-xl border">
                  <MenuItemImage
                    key={previewImageUrl}
                    src={previewImageUrl}
                    hasItemImage={Boolean(itemImageUrl)}
                    orientation={form.orientation}
                    available={form.available}
                    theme={{ primary: cafe.primary_color, accent: cafe.accent_color, background: cafe.background_color }}
                    alt={form.name ? `Preview of ${form.name}` : "Menu item image preview"}
                    onError={() => setFailedPreviewUrl(previewImageUrl)}
                    onLoad={() => setFailedPreviewUrl((current) => current === previewImageUrl ? "" : current)}
                  />
                </div>
                {previewImageUrl && failedPreviewUrl === previewImageUrl ? (
                  <p role="alert" className="mt-1 text-xs text-red-600">Image could not be loaded. Check that the link is public and accessible.</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    {itemImageUrl ? "Preview of the item image." : previewImageUrl ? "Using the saved category default image." : "No image set; the default placeholder will be shown."}
                  </p>
                )}
              </div>

              <label className="text-sm font-medium">
                Menu display order
                <input
                  type="number"
                  name="sort_order"
                  min="0"
                  step="1"
                  value={form.sort_order}
                  onChange={updateField}
                  className="mt-2 border rounded-lg p-3 w-full"
                />
                <span className="mt-1 block text-xs font-normal text-gray-500">Lower numbers appear first within a category. Sold-out items may appear last, depending on your store settings.</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-5 mt-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="available" checked={form.available} onChange={updateField} />
                Available for display
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" name="bestseller" checked={form.bestseller} onChange={updateField} />
                Best Seller
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" name="recommended" checked={form.recommended} onChange={updateField} />
                Must Try!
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
                    setForm({ ...emptyForm, ...defaultCategoryFields });
                    setEditingId(null);
                    setMenuTab("list");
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
            <h3 className="font-bold text-lg mb-4">Store Details & Appearance</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Store name</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input type="checkbox" checked={theme.show_store_name} onChange={(event) => setTheme({ ...theme, show_store_name: event.target.checked })} className="accent-[#173B30]" />
                    Show store name on customer menu
                  </label>
                  <div className="sm:col-span-2">
                    <label htmlFor="store-name" className="text-sm font-medium">Store name</label>
                    <input
                      id="store-name"
                      ref={storeNameRef}
                      type="text"
                      value={theme.name}
                      onChange={(event) => {
                        const name = event.target.value;
                        setTheme((current) => ({ ...current, name, store_name_styles: rebaseStoreNameStyles(current.name, name, current.store_name_styles) }));
                      }}
                      onSelect={(event) => setNameSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd })}
                      className="mt-2 h-12 w-full rounded-lg border px-3"
                    />
                    <p className="mt-1 text-xs text-gray-500">Special characters are supported, for example Café or Niño.</p>
                    <div className="mt-2 flex gap-2">
                      {["bold", "italic"].map((style) => (
                        <button
                          key={style}
                          type="button"
                          disabled={nameSelection.start === nameSelection.end}
                          aria-pressed={isStoreNameStyled(theme.name, theme.store_name_styles, nameSelection.start, nameSelection.end, style)}
                          onClick={() => {
                            const { selectionStart: start, selectionEnd: end } = storeNameRef.current;
                            setTheme((current) => ({ ...current, store_name_styles: toggleStoreNameStyle(current.name, current.store_name_styles, start, end, style) }));
                            storeNameRef.current.focus();
                            storeNameRef.current.setSelectionRange(start, end);
                          }}
                          className={`rounded border px-3 py-1 text-sm disabled:opacity-40 aria-pressed:bg-[#173B30] aria-pressed:text-white ${style === "bold" ? "font-bold" : "italic"}`}
                        >
                          {style === "bold" ? "Bold" : "Italic"}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Select part of the store name to toggle bold or italic.</p>
                  </div>
                  <label className="text-sm font-medium">
                    Store name size: {theme.store_name_font_size}px
                    <input
                      type="range"
                      min="20"
                      max="64"
                      value={theme.store_name_font_size}
                      onChange={(event) => setTheme({ ...theme, store_name_font_size: Number(event.target.value) })}
                      className="mt-3 block w-full accent-[#173B30]"
                    />
                  </label>
                  <FontSelector
                    label="Store name font"
                    value={theme.store_name_font_family}
                    onChange={(value) => setTheme({ ...theme, store_name_font_family: value })}
                    status={storeNameFontStatus}
                  />
                  <label className="text-sm font-medium">
                    Store name font color
                    <span className="mt-2 flex items-center gap-3">
                      <input type="color" value={theme.store_name_font_color} onChange={(event) => setTheme({ ...theme, store_name_font_color: event.target.value.toUpperCase() })} className="h-12 w-16 rounded-lg border" />
                      <span className="font-mono">{theme.store_name_font_color}</span>
                    </span>
                  </label>
                </div>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Business details</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Business type
                    <select value={theme.business_type} onChange={(event) => setTheme({ ...theme, business_type: event.target.value })} className="mt-2 h-12 w-full rounded-lg border bg-white px-3">
                      <option value="cafe">Cafe</option>
                      <option value="restaurant">Restaurant</option>
                      <option value="bar">Bar</option>
                      <option value="bar_and_restaurant">Bar and Restaurant</option>
                      <option value="cafe_and_bar">Cafe and Bar</option>
                      <option value="bar_and_cafe">Bar and Cafe</option>
                      <option value="store">Store</option>
                      <option value="shop">Shop</option>
                      <option value="hobby_shop">Hobby Shop</option>
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Locale
                    <input type="text" value={theme.locale} onChange={(event) => setTheme({ ...theme, locale: slugify(event.target.value) })} className="mt-2 h-12 w-full rounded-lg border px-3" />
                  </label>
                  <label className="text-sm font-medium sm:col-span-2">
                    Store URL
                    <div className="mt-2 flex h-12 items-center rounded-lg border overflow-hidden">
                      <span className="px-3 text-gray-400">/{slugify(theme.business_type || "cafe")}/{theme.locale}/</span>
                      <input type="text" value={theme.slug} onChange={(event) => setTheme({ ...theme, slug: event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, "") })} className="h-full flex-1 px-3 outline-none" />
                      <button
                        type="button"
                        onClick={() => window.open(savedStoreUrl, "_blank", "noopener,noreferrer")}
                        disabled={!savedStoreUrl}
                        className="h-full border-l px-3 text-[#173B30] disabled:cursor-default disabled:opacity-40"
                        title="Open saved store menu in new tab"
                      >
                        <ExternalLink size={18} />
                      </button>
                    </div>
                  </label>
                </div>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Colors</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Primary color
                    <span className="mt-1 block text-xs font-normal text-gray-500">Used for the menu header, selected categories, and section headings.</span>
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
                    <span className="mt-1 block text-xs font-normal text-gray-500">Used for the default logo icon and some themed illustrations.</span>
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
                    <span className="mt-1 block text-xs font-normal text-gray-500">Used for the page background and some themed illustrations.</span>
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
                </div>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Store description</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <DescriptionEditor
                    id="cafe-description"
                    label="Description"
                    value={theme.description}
                    onChange={(description) => setTheme((current) => ({ ...current, description }))}
                    className="sm:col-span-2"
                  />
                  <label className="text-sm font-medium">
                    Description size: {theme.description_font_size}px
                    <input
                      type="range"
                      min="12"
                      max="32"
                      value={theme.description_font_size}
                      onChange={(event) => setTheme({ ...theme, description_font_size: Number(event.target.value) })}
                      className="mt-3 block w-full accent-[#173B30]"
                    />
                  </label>
                  <FontSelector
                    label="Description font"
                    value={theme.description_font_family}
                    onChange={(value) => setTheme({ ...theme, description_font_family: value })}
                    status={descriptionFontStatus}
                  />
                  <label className="text-sm font-medium">
                    Description font color
                    <span className="mt-2 flex items-center gap-3">
                      <input type="color" value={theme.description_font_color} onChange={(event) => setTheme({ ...theme, description_font_color: event.target.value.toUpperCase() })} className="h-12 w-16 rounded-lg border" />
                      <span className="font-mono">{theme.description_font_color}</span>
                    </span>
                  </label>
                </div>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Store logo</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input type="checkbox" checked={theme.show_logo} onChange={(event) => setTheme({ ...theme, show_logo: event.target.checked })} className="accent-[#173B30]" />
                    Show logo on customer menu
                  </label>
                  <label className="text-sm font-medium sm:col-span-2">
                    Logo URL (optional)
                    <input type="url" value={theme.logo_url} onChange={(event) => setTheme({ ...theme, logo_url: event.target.value })} placeholder="https://example.com/logo.png" className="mt-2 h-12 w-full rounded-lg border px-3" />
                    <span className="mt-1 block text-xs font-normal text-gray-500">If empty, a default icon is shown when the logo is visible.</span>
                  </label>
                  <div className="sm:col-span-2">
                    <ImageUploadButton label="Or upload a logo" maxSize={512} onUploaded={(url) => setTheme((current) => ({ ...current, logo_url: url }))} />
                  </div>
                  <label className="text-sm font-medium">
                    Logo position
                    <select value={theme.logo_position} onChange={(event) => setTheme({ ...theme, logo_position: event.target.value })} className="mt-2 h-12 w-full rounded-lg border bg-white px-3">
                      <option value="above">Above store name</option>
                      <option value="below">Below store name</option>
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Logo size: {theme.logo_size}px
                    <input
                      type="range"
                      min="40"
                      max="250"
                      value={theme.logo_size}
                      onChange={(event) => setTheme({ ...theme, logo_size: Number(event.target.value) })}
                      className="mt-3 block w-full accent-[#173B30]"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Logo shape
                    <select
                      value={theme.logo_shape}
                      onChange={(event) => setTheme({ ...theme, logo_shape: event.target.value })}
                      className="mt-2 h-12 w-full rounded-lg border bg-white px-3"
                    >
                      <option value="circle">Circle</option>
                      <option value="circle_fit">Circle fit (may crop)</option>
                      <option value="rounded">Rounded square</option>
                      <option value="rounded_fit">Rounded square fit (may crop)</option>
                      <option value="original">Original shape</option>
                      <option value="fit">Square fit (may crop)</option>
                    </select>
                  </label>
                </div>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Allergen Information</legend>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={theme.allergen_information_enabled}
                    onChange={(event) => setTheme({ ...theme, allergen_information_enabled: event.target.checked })}
                    className="accent-[#173B30]"
                  />
                  Enable allergen information on the customer menu
                </label>
                <label className="mt-3 block text-sm font-medium">
                  Title
                  <input
                    type="text"
                    value={theme.allergen_information_title}
                    onChange={(event) => setTheme({ ...theme, allergen_information_title: event.target.value })}
                    className="mt-2 block h-12 w-full rounded-lg border px-3 font-normal"
                  />
                </label>
                <label className="mt-3 block text-sm font-medium">
                  Disclaimer
                  <textarea
                    value={theme.allergen_information}
                    onChange={(event) => setTheme({ ...theme, allergen_information: event.target.value })}
                    rows={4}
                    className="mt-2 block w-full rounded-lg border p-3 font-normal"
                  />
                </label>
              </fieldset>
              <fieldset className="rounded-lg border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-medium">Order via Messenger</legend>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={theme.messenger_order_enabled}
                    onChange={(event) => setTheme({ ...theme, messenger_order_enabled: event.target.checked })}
                    className="accent-[#173B30]"
                  />
                  Enable ordering via Messenger
                </label>
                <label className="mt-3 block text-sm font-medium">
                  Facebook Page Messenger link
                  <input
                    type="url"
                    value={theme.messenger_page_url}
                    onChange={(event) => setTheme({ ...theme, messenger_page_url: event.target.value })}
                    placeholder="https://m.me/YourPage"
                    className="mt-2 block h-12 w-full rounded-lg border px-3 font-normal"
                  />
                </label>
                <p className="mt-2 text-xs text-gray-500">Customers copy their order and send it to your Page in Messenger. Confirm orders and payment in chat.</p>
              </fieldset>
              <label className="text-sm font-medium sm:col-span-2">
                Sold-out Product Display
                <select
                  value={theme.sold_out_display}
                  onChange={(event) => setTheme({ ...theme, sold_out_display: event.target.value })}
                  className="mt-2 h-12 w-full rounded-lg border bg-white px-3"
                >
                  <option value="bottom">Move to the Bottom</option>
                  <option value="original">Keep Original Order</option>
                </select>
                <span className="mt-1 block text-xs font-normal text-gray-500">Controls the customer menu without changing your saved product order.</span>
              </label>
            </div>
            <div className="mt-5 rounded-xl p-5 text-center text-white" style={{ backgroundColor: theme.primary_color }}>
              <StoreIdentity cafe={theme} preview />
              <FormattedDescription
                value={theme.description || "Store description"}
                className="mt-2"
                centered
                style={{ fontFamily: getFontFamily(theme.description_font_family), fontSize: `${theme.description_font_size}px`, color: theme.description_font_color }}
              />
            </div>
            <button type="button" onClick={saveTheme} className="mt-5 bg-[#173B30] text-white px-6 py-3 rounded-lg">
              Save Details & Appearance
            </button>
            <StoreQrCode url={savedStoreUrl} slug={slugify(cafe.slug || "")} />
          </section>
        ) : activeTab === "categories" ? (
          <section className="bg-white rounded-2xl p-5 shadow-sm mb-8">
            <h3 className="font-bold text-lg mb-4">Menu Categories</h3>
            <p className="mb-4 text-sm text-gray-600">Each category needs a default image, used for menu items without their own image.</p>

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
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{category}</span>
                    <div className="mt-2 flex items-center gap-3">
                      {theme.category_images?.[category]?.trim() && (
                        <ThemedCategoryImage
                          src={normalizeImageUrl(theme.category_images[category])}
                          theme={{ primary: theme.primary_color, accent: theme.accent_color, background: theme.background_color }}
                          alt=""
                          className="h-16 w-20 shrink-0 rounded-lg border bg-white p-1 object-contain"
                        />
                      )}
                      <div className="min-w-0">
                        <p className={`text-xs ${theme.category_images?.[category]?.trim() ? "text-gray-500" : "text-red-600"}`}>
                          {theme.category_images?.[category]?.trim()
                            ? Object.entries(presetCategoryImages).find(([, url]) => url === theme.category_images[category])?.[0] || "Custom image"
                            : "Default image required"}
                        </p>
                        <button type="button" onClick={() => setImagePickerCategory(category)} aria-label={`${theme.category_images?.[category]?.trim() ? "Change" : "Choose"} image for ${category}`} className="mt-1 rounded border px-2 py-1 text-xs font-medium">
                          {theme.category_images?.[category]?.trim() ? "Change image" : "Choose image"}
                        </button>
                      </div>
                    </div>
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
            {imagePickerCategory !== null && (
              <CategoryImagePicker
                category={imagePickerCategory}
                value={theme.category_images?.[imagePickerCategory] || ""}
                presets={presetCategoryImages}
                theme={{ primary: theme.primary_color, accent: theme.accent_color, background: theme.background_color }}
                onSelect={(url) => setTheme((current) => ({
                  ...current,
                  category_images: { ...current.category_images, [imagePickerCategory]: url },
                }))}
                onClose={() => setImagePickerCategory(null)}
              />
            )}
          </section>
        ) : null}

        {activeTab === "menu" && menuTab === "list" && (
          <>
            <h3 className="text-xl font-bold mb-4">
              Menu Items ({filteredOwnerMenu.length}/{menu.length})
            </h3>
            <p className="mb-4 text-sm text-gray-600">Drag the handle to reorder. With a keyboard, press Space, use the arrow keys, then press Space to drop. The customer menu may group items by category or move sold-out items to the bottom.</p>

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

            <div className="mb-4 flex flex-wrap gap-2 p-1">
              {highlightFilters.map((filter) => (
                <HighlightFilter
                  key={filter}
                  filter={filter}
                  onClick={() => setHighlightFilter(filter)}
                  selected={highlightFilter === filter}
                  accentColor="#E9C99A"
                  activeColor="#173B30"
                />
              ))}
            </div>

            <DndContext
              sensors={dragSensors}
              collisionDetection={closestCenter}
              onDragEnd={moveItem}
              accessibility={{
                announcements: {
                  onDragStart: ({ active }) => `Picked up ${orderedOwnerMenu.find((item) => item.id === active.id)?.name || "item"}.`,
                  onDragOver: ({ active, over }) => over ? `${orderedOwnerMenu.find((item) => item.id === active.id)?.name || "Item"} is over position ${orderedOwnerMenu.findIndex((item) => item.id === over.id) + 1}.` : "Not over a menu item.",
                  onDragEnd: ({ active, over }) => over ? `Dropped ${orderedOwnerMenu.find((item) => item.id === active.id)?.name || "item"} at position ${orderedOwnerMenu.findIndex((item) => item.id === over.id) + 1}.` : "Reordering cancelled.",
                  onDragCancel: () => "Reordering cancelled.",
                },
              }}
            >
            <SortableContext items={orderedOwnerMenu.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {filteredOwnerMenu.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  No menu items found. Adjust your search or category filter.
                </div>
              ) : (
                orderedOwnerMenu.map((item) => {
                  return (
                    <SortableMenuRow
                      key={item.id}
                      item={item}
                      disabled={movingItem}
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
                          {item.bestseller && <ProductBadge type="Bestseller" className="ml-2" />}
                          {item.recommended && <ProductBadge type="Recommended" className="ml-2" />}
                          {item.is_new && <ProductBadge type="New" className="ml-2" />}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {(Array.isArray(item.categories) && item.categories.length
                            ? item.categories.join(" · ")
                            : item.category) + ` · ${getItemVariants(item).length ? "From " : ""}₱${Number(item.price).toFixed(2)}`}
                        </p>
                      </div>

                      <button
                        onClick={() => editItem(item)}
                        disabled={movingItem}
                        className="p-2 text-blue-600 disabled:opacity-40"
                        title="Edit"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteItem(item.id)}
                        disabled={movingItem}
                        className="p-2 text-red-500 disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </SortableMenuRow>
                  );
                })
              )}
            </div>
            </SortableContext>
            </DndContext>
          </>
        )}
      </main>
    </div>
  );
}
