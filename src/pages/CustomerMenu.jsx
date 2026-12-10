import { useRef, useState } from "react";
import { Info, Search } from "lucide-react";
import { normalizeImageUrl } from "../data/cafeStore";
import ItemImageGallery from "../components/ItemImageGallery";
import { getItemImages } from "../data/menuImages";
import StoreIdentity from "../components/StoreIdentity";
import ProductBadge from "../components/ProductBadge";
import FormattedDescription from "../components/FormattedDescription";
import HighlightFilter from "../components/HighlightFilter";
import { sortCustomerMenu } from "../data/menuOrder";
import { formatOrderSummary, getMessengerPageUrl, getOrderItems, orderItemKey } from "../data/messengerOrder";
import { getMenuItemCategoryImage } from "../data/categoryImages";
import { getItemVariants } from "../data/menuVariants";
import { getFontFamily } from "../lib/googleFonts";
import useGoogleFont from "../lib/useGoogleFont";
import { copyTextAndOpen } from "../lib/copyText";

export default function CustomerMenu({ cafe, menu }) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [highlight, setHighlight] = useState("All");
  const [quantities, setQuantities] = useState({});
  const [selectedVariants, setSelectedVariants] = useState({});
  const [copyStatus, setCopyStatus] = useState(null);
  const [sendingOrder, setSendingOrder] = useState(false);
  const orderSummaryRef = useRef(null);

  const messengerUrl = cafe.messenger_order_enabled ? getMessengerPageUrl(cafe.messenger_page_url ?? "") : "";
  const orderItems = getOrderItems(menu, quantities);
  const orderSummary = formatOrderSummary(cafe.name, orderItems);

  const changeQuantity = (key, change) => {
    setQuantities((current) => ({
      ...current,
      [key]: Math.max(0, Math.min(99, (current[key] || 0) + change)),
    }));
    setCopyStatus(null);
  };

  const sendOrder = async () => {
    setSendingOrder(true);
    setCopyStatus(null);
    try {
      await copyTextAndOpen(
        orderSummaryRef.current,
        navigator.clipboard,
        document,
        {
          open: () => window.open("about:blank", "_blank"),
          url: messengerUrl,
          setStatus: setCopyStatus,
          wait: (ms) => new Promise((resolve) => window.setTimeout(resolve, ms)),
        },
      );
    } catch (error) {
      console.error("Unable to prepare Messenger order:", error);
      setCopyStatus({ error: true, message: "Could not prepare Messenger. Check your order and try again." });
    } finally {
      setSendingOrder(false);
    }
  };

  const primaryColor = cafe.primary_color || "#173B30";
  const accentColor = cafe.accent_color || "#E9C99A";
  const backgroundColor = cafe.background_color || "#F7F4ED";
  const storeNameFontFamily = cafe.store_name_font_family;
  const storeNameFontColor = cafe.store_name_font_color || "#FFFFFF";
  const descriptionFontFamily = cafe.description_font_family;
  const descriptionFontSize = Number(cafe.description_font_size) || 14;
  useGoogleFont(storeNameFontFamily);
  useGoogleFont(descriptionFontFamily);

  const categories = ["All", ...cafe.categories
    .filter((category) => category !== "All" && category !== "New" && category !== "What's New")
    .filter((category) => menu.some((item) => {
      const itemCategories = Array.isArray(item.categories)
        ? item.categories
        : (item.category ? [item.category] : []);

      return itemCategories.includes(category);
    }))];

  const baseFilteredMenu = sortCustomerMenu(menu, cafe.sold_out_display)
    .filter((item) => {
      const itemCategories = Array.isArray(item.categories)
        ? item.categories
        : (item.category ? [item.category] : []);

      const matchesCategory = category === "All" || itemCategories.includes(category);
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });

  const highlightedMenu = highlight === "All"
    ? baseFilteredMenu
    : baseFilteredMenu.filter((item) => {
        if (highlight === "Bestseller") return item.bestseller;
        if (highlight === "Recommended") return item.recommended;
        if (highlight === "New") return item.is_new;
        return false;
      });

  const highlightFilters = [
    "All",
    ...(menu.some((item) => item.is_new) ? ["New"] : []),
    ...(menu.some((item) => item.bestseller) ? ["Bestseller"] : []),
    ...(menu.some((item) => item.recommended) ? ["Recommended"] : []),
  ];

  const filteredMenu = highlightedMenu.length > 0
    ? highlightedMenu
    : baseFilteredMenu;

  const sectionNames = (cafe.categories || ["All"])
    .filter((category) => category !== "All" && category !== "New" && category !== "What's New");

  const groupedMenuSections = [...sectionNames, "Other"]
    .map((sectionCategory) => ({
      name: sectionCategory,
      items: filteredMenu.filter((item) => {
        const itemCategories = Array.isArray(item.categories)
          ? item.categories
          : (item.category ? [item.category] : []);
        const primaryCategory = itemCategories.find((name) => sectionNames.includes(name)) || itemCategories[0];
        return sectionCategory === "Other"
          ? !sectionNames.includes(primaryCategory)
          : primaryCategory === sectionCategory;
      }),
    }))
    .filter((section) => section.items.length > 0);

  const getItemImage = (item) => {
    if (item.image) return normalizeImageUrl(item.image);
    return normalizeImageUrl(getMenuItemCategoryImage(item, cafe.category_images));
  };

  const renderMenuCard = (item) => {
    const variants = getItemVariants(item);
    const selectedId = selectedVariants[item.id] || "";
    const selectedVariant = variants.find((variant) => String(variant.id) === selectedId);
    const quantityKey = orderItemKey(item.id, selectedVariant?.id ?? null);
    const quantity = variants.length && !selectedVariant ? 0 : quantities[quantityKey] || 0;
    const itemLabel = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;

    return (
    <div
      key={item.id}
      className="bg-white rounded-2xl overflow-hidden shadow-sm"
    >
      <ItemImageGallery
        images={item.image ? getItemImages(item).map(normalizeImageUrl) : [getItemImage(item)]}
        hasItemImage={Boolean(item.image)}
        orientation={item.orientation}
        available={item.available}
        theme={{ primary: primaryColor, accent: accentColor, background: backgroundColor }}
        alt={item.name}
      />

      {!item.available && (
        <div className="bg-[#252A24] px-3 py-1 text-center text-xs font-bold tracking-wide text-white">
          SOLD OUT
        </div>
      )}

      <div className="p-5">
        {(item.bestseller || item.recommended || item.is_new) && (
          <div className="flex flex-wrap gap-2 mb-3">
            {item.bestseller && (
              <ProductBadge type="Bestseller" />
            )}
            {item.recommended && (
              <ProductBadge type="Recommended" />
            )}
            {item.is_new && (
              <ProductBadge type="New" />
            )}
          </div>
        )}

        <div className="flex justify-between gap-2">
          <h3 className="font-bold">{item.name}</h3>
          <span className="font-bold whitespace-nowrap">{variants.length > 0 ? "From " : ""}₱{Number(item.price).toFixed(2)}</span>
        </div>

        <FormattedDescription value={item.description} className="text-sm text-gray-500 mt-2" />

        {variants.length > 0 && (
          <ul aria-label={`${item.name} variants and prices`} className="mt-3 space-y-1 text-sm text-gray-700">
            {variants.map((variant) => (
              <li key={variant.id} className="flex justify-between gap-2">
                <span>{variant.name}</span>
                <span className="whitespace-nowrap">₱{Number(variant.price).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}

        {Array.isArray(item.categories) && item.categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {item.categories.map((category) => (
              <span key={category} className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-600">
                {category}
              </span>
            ))}
          </div>
        )}

        {item.available && <p className="text-xs mt-4 font-medium text-green-700">Available</p>}
        {messengerUrl && item.available && (
          <div className="mt-4">
            {variants.length > 0 && (
              <label className="block text-sm font-medium">
                Choose a variant
                <select
                  value={selectedId}
                  disabled={sendingOrder}
                  onChange={(event) => setSelectedVariants((current) => ({ ...current, [item.id]: event.target.value }))}
                  className="mt-2 h-10 w-full rounded-lg border bg-white px-2 font-normal"
                >
                  <option value="">Select a variant</option>
                  {variants.map((variant) => {
                    const count = quantities[orderItemKey(item.id, variant.id)] || 0;
                    return <option key={variant.id} value={String(variant.id)}>{variant.name} — ₱{Number(variant.price).toFixed(2)}{count ? ` (${count} in order)` : ""}</option>;
                  })}
                </select>
              </label>
            )}
            <div className={`${variants.length ? "mt-3 " : ""}flex items-center gap-3`}>
              {quantity > 0 ? (
                <>
                  <button type="button" onClick={() => changeQuantity(quantityKey, -1)} disabled={sendingOrder} aria-label={`Remove one ${itemLabel}`} className="h-10 w-10 rounded-lg border text-lg disabled:opacity-40">−</button>
                  <span aria-label={`${itemLabel} quantity`}>{quantity}</span>
                  <button type="button" onClick={() => changeQuantity(quantityKey, 1)} disabled={sendingOrder || quantity >= 99} aria-label={`Add one ${itemLabel}`} className="h-10 w-10 rounded-lg border text-lg disabled:opacity-40">+</button>
                </>
              ) : (
                <button type="button" onClick={() => changeQuantity(quantityKey, 1)} disabled={sendingOrder || (variants.length > 0 && !selectedVariant)} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-40" style={{ backgroundColor: primaryColor }}>Add to order</button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    );
  };

  return (
    <div className="min-h-screen text-[#263B32]" style={{ backgroundColor }}>
      <header className="text-white p-8 text-center" style={{ backgroundColor: primaryColor }}>
        <StoreIdentity cafe={cafe} />
        <FormattedDescription
          value={cafe.description}
          className="mt-2"
          centered
          style={{
            fontFamily: getFontFamily(descriptionFontFamily),
            fontSize: `${descriptionFontSize}px`,
            color: cafe.description_font_color || "#D1D5DB",
          }}
        />
      </header>

      <main className="max-w-5xl mx-auto p-5">
        <div className="flex items-center bg-white rounded-xl px-4 py-3 mb-6 shadow-sm">
          <Search size={20} className="text-gray-400" />
          <input
            className="w-full outline-none ml-3"
            placeholder="Search menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm ${category === item ? "font-bold" : ""}`}
              style={category === item
                ? { backgroundColor: primaryColor, color: storeNameFontColor }
                : { backgroundColor: "#FFFFFF", color: "#263B32" }}
            >
              {item}
            </button>
          ))}
        </div>

        {highlightFilters.length > 1 && <div className="flex gap-2 overflow-x-auto p-1 pb-3">
          {highlightFilters.map((filter) => (
            <HighlightFilter
              key={filter}
              filter={filter}
              onClick={() => setHighlight(filter)}
              selected={highlight === filter}
              accentColor={accentColor}
              activeColor={primaryColor}
              activeTextColor={storeNameFontColor}
            />
          ))}
        </div>}

        {messengerUrl && orderItems.length > 0 && (
          <section id="order-summary" aria-labelledby="order-heading" className="mb-6 rounded-xl bg-white p-5 shadow-sm">
            <h2 id="order-heading" className="text-lg font-bold" style={{ color: primaryColor }}>Your order</h2>
            <p className="mt-1 text-sm text-gray-600">Send to Messenger copies your order and opens the chat in a new tab. Paste and send it there; the store will confirm availability and the final total.</p>
            <textarea
              ref={orderSummaryRef}
              aria-label="Order summary"
              readOnly
              value={orderSummary}
              rows={Math.min(12, orderItems.length + 5)}
              className="mt-3 w-full rounded-lg border p-3 text-sm"
            />
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={sendOrder} disabled={sendingOrder} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-40" style={{ backgroundColor: primaryColor }}>Send to Messenger</button>
            </div>
            <p role="status" className={copyStatus ? `mt-3 rounded-lg border p-3 text-sm font-semibold ${copyStatus.error ? "border-red-300 bg-red-50 text-red-800" : "border-green-300 bg-green-50 text-green-800"}` : ""}>{copyStatus?.message}</p>
          </section>
        )}

        <h2 className="text-xl font-bold mb-4" style={{ color: primaryColor }}>
          Our Menu
        </h2>
        {category === "All" && !search.trim() ? (
          <div className="space-y-8">
            {groupedMenuSections.map((section) => (
              <section key={section.name}>
                <div className="mb-4 flex items-center gap-3">
                  <h3 className="shrink-0 text-lg font-semibold tracking-tight" style={{ color: primaryColor }}>{section.name}</h3>
                  <span className="h-px flex-1 rounded-full opacity-30" style={{ backgroundColor: primaryColor }} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {section.items.map((item) => renderMenuCard(item))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMenu.map((item) => renderMenuCard(item))}
          </div>
        )}

        {filteredMenu.length === 0 && (
          <p className="text-center text-gray-500 py-12">
            No menu items found.
          </p>
        )}
        {cafe.allergen_information_enabled && (
          <section aria-labelledby="allergen-information-heading" className="mt-8 flex gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700 sm:p-5">
            <Info aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <h2 id="allergen-information-heading" className="break-words font-semibold">{cafe.allergen_information_title ?? "Allergen Information"}</h2>
              <p className="mt-1 whitespace-pre-wrap break-words">{cafe.allergen_information}</p>
            </div>
          </section>
        )}
      </main>

      <footer className="text-center text-xs text-gray-400 p-8">
        <p>Powered by PH QuickServe</p>
        <a href="mailto:phquickserve@gmail.com" className="mt-1 inline-block hover:underline">
          phquickserve@gmail.com
        </a>
      </footer>
      {messengerUrl && orderItems.length > 0 && (
        <div className="sticky bottom-4 flex justify-center px-4">
          <a href="#order-summary" className="rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg" style={{ backgroundColor: primaryColor }}>
            View order ({orderItems.reduce((sum, item) => sum + item.quantity, 0)})
          </a>
        </div>
      )}
    </div>
  );
}
