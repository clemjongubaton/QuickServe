import { useState } from "react";
import { Search, Coffee, UtensilsCrossed } from "lucide-react";
import { getThemedCategoryImage, normalizeImageUrl } from "../data/cafeStore";
import ThemedCategoryImage from "../components/ThemedCategoryImage";

export default function CustomerMenu({ cafe, menu }) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [highlight, setHighlight] = useState("All");

  const primaryColor = cafe.primary_color || "#173B30";
  const accentColor = cafe.accent_color || "#E9C99A";
  const backgroundColor = cafe.background_color || "#F7F4ED";

  const categories = ["All", ...cafe.categories
    .filter((category) => category !== "All" && category !== "New" && category !== "What's New")
    .filter((category) => menu.some((item) => {
      const itemCategories = Array.isArray(item.categories)
        ? item.categories
        : (item.category ? [item.category] : []);

      return itemCategories.includes(category);
    }))];

  const baseFilteredMenu = [...menu]
    .sort((a, b) => {
      if (Boolean(a.is_new) !== Boolean(b.is_new)) return a.is_new ? -1 : 1;
      if (Boolean(a.available) !== Boolean(b.available)) return a.available ? -1 : 1;
      return Number(a.sort_order || 0) - Number(b.sort_order || 0);
    })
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

  const filteredMenu = highlightedMenu.length > 0
    ? highlightedMenu
    : baseFilteredMenu;

  const groupedMenuSections = (cafe.categories || ["All"])
    .filter((category) => category !== "All" && category !== "New" && category !== "What's New")
    .map((sectionCategory) => ({
      name: sectionCategory,
      items: filteredMenu.filter((item) => {
        const itemCategories = Array.isArray(item.categories)
          ? item.categories
          : (item.category ? [item.category] : []);
        const primaryCategory = item.category || itemCategories[0];
        return primaryCategory === sectionCategory;
      }),
    }))
    .filter((section) => section.items.length > 0);

  const getItemImage = (item) => {
    if (item.image) return normalizeImageUrl(item.image);

    const itemCategories = Array.isArray(item.categories)
      ? item.categories
      : (item.category ? [item.category] : []);

    const fallbackCategory = item.category || itemCategories[0];
    const categoryImage = cafe.category_images?.[fallbackCategory];
    return categoryImage
      ? getThemedCategoryImage(fallbackCategory, categoryImage, {
          primary: primaryColor,
          accent: accentColor,
          background: backgroundColor,
        })
      : "";
  };

  const renderMenuCard = (item) => (
    <div
      key={item.id}
      className="bg-white rounded-2xl overflow-hidden shadow-sm"
    >
      {getItemImage(item) ? (
        <ThemedCategoryImage
          src={getItemImage(item)}
          theme={{ primary: primaryColor, accent: accentColor, background: backgroundColor }}
          alt={item.name}
          className={`w-full ${item.image ? (item.orientation === "portrait" ? "object-contain bg-white p-2" : "object-cover") : "object-scale-down bg-white p-2"} ${item.orientation === "portrait" ? "h-64" : "h-44"}`}
        />
      ) : (
        <div className={`${item.orientation === "portrait" ? "h-64" : "h-44"} bg-[#E9E3D5] flex items-center justify-center`}>
          <UtensilsCrossed size={40} className="text-[#A58D6D]" />
        </div>
      )}

      <div className="p-5">
        {(item.bestseller || item.recommended || item.is_new) && (
          <div className="flex flex-wrap gap-2 mb-3">
            {item.bestseller && (
              <span className="rounded-full bg-[#F2C96D] px-3 py-1 text-xs font-bold text-[#173B30]">Bestseller</span>
            )}
            {item.recommended && (
              <span className="rounded-full bg-[#DDEADF] px-3 py-1 text-xs font-bold text-[#173B30]">Recommended</span>
            )}
            {item.is_new && (
              <span className="rounded-full bg-[#E1F5FE] px-3 py-1 text-xs font-bold text-[#01579B]">New</span>
            )}
          </div>
        )}

        <div className="flex justify-between gap-2">
          <h3 className="font-bold">{item.name}</h3>
          <span className="font-bold whitespace-nowrap">₱{Number(item.price).toFixed(2)}</span>
        </div>

        <p className="text-sm text-gray-500 mt-2">{item.description}</p>

        {Array.isArray(item.categories) && item.categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {item.categories.map((category) => (
              <span key={category} className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-600">
                {category}
              </span>
            ))}
          </div>
        )}

        <p className={`text-xs mt-4 font-medium ${item.available ? "text-green-700" : "text-red-500"}`}>
          {item.available ? "Available" : "Sold Out"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-[#263B32]" style={{ backgroundColor }}>
      <header className="text-white p-8 text-center" style={{ backgroundColor: primaryColor }}>
        {cafe.logo_url ? (
          <img
            src={normalizeImageUrl(cafe.logo_url)}
            alt={`${cafe.name} logo`}
            className="mx-auto mb-3 h-20 w-20 rounded-full object-cover bg-white p-1"
          />
        ) : (
          <Coffee size={36} className="mx-auto mb-3" style={{ color: accentColor }} />
        )}
        <h1 className="text-3xl font-bold">{cafe.name}</h1>
        <p className="text-sm text-gray-300 mt-2">
          {cafe.description}
        </p>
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
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm`}
              style={category === item
                ? { backgroundColor: primaryColor, color: "#FFFFFF" }
                : { backgroundColor: "#FFFFFF", color: "#263B32" }}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-3">
          {["All", ...(menu.some((item) => item.is_new) ? ["New"] : []), "Bestseller", "Recommended"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setHighlight(filter)}
              className="px-3 py-1 rounded-full whitespace-nowrap text-xs border transition-all"
              style={filter === "Bestseller"
                ? {
                    backgroundColor: "#F2C96D",
                    color: "#173B30",
                    borderColor: highlight === filter ? "#173B30" : "#F2C96D",
                    boxShadow: highlight === filter ? "0 0 0 2px #173B30 inset" : "none",
                  }
                : filter === "Recommended"
                  ? {
                      backgroundColor: "#DDEADF",
                      color: "#173B30",
                      borderColor: highlight === filter ? "#173B30" : "#DDEADF",
                      boxShadow: highlight === filter ? "0 0 0 2px #173B30 inset" : "none",
                    }
                  : filter === "New"
                  ? {
                      backgroundColor: "#E1F5FE",
                      color: "#01579B",
                      borderColor: highlight === filter ? "#01579B" : "#E1F5FE",
                      boxShadow: highlight === filter ? "0 0 0 2px #01579B inset" : "none",
                    }
                  : {
                      backgroundColor: highlight === filter ? primaryColor : "#FFFFFF",
                      color: highlight === filter ? "#FFFFFF" : "#263B32",
                      borderColor: highlight === filter ? primaryColor : "#FFFFFF",
                    }}
            >
              {highlight === filter ? "✓ " : ""}{filter}
            </button>
          ))}
        </div>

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
      </main>

      <footer className="text-center text-xs text-gray-400 p-8">
        <p>Powered by PH QuickServe</p>
        <a href="mailto:phquickserve@gmail.com" className="mt-1 inline-block hover:underline">
          phquickserve@gmail.com
        </a>
      </footer>
    </div>
  );
}
