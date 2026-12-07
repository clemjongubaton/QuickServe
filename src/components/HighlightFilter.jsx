import { productBadgeClass, productBadges } from "../data/productBadges";

export default function HighlightFilter({ filter, selected, onClick, accentColor, activeColor, activeTextColor = "#FFFFFF" }) {
  const badge = productBadges[filter];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border-2 border-transparent px-0.5 focus-visible:border-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#252A24]"
    >
      <span
        className={`${filter === "All" ? "rounded-full px-3 py-1 text-xs whitespace-nowrap" : productBadgeClass} border ${selected ? "font-bold border-white outline-2 outline-offset-1" : "border-transparent outline-1"} outline-solid`}
        style={{
          backgroundColor: badge ? badge.backgroundColor : selected ? activeColor : "#FFFFFF",
          color: badge ? badge.color : selected ? activeTextColor : "#263B32",
          outlineColor: accentColor,
        }}
      >
        {selected ? "✓ " : ""}{badge ? badge.label : "All"}
      </span>
    </button>
  );
}
