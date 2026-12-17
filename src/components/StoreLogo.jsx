import { Coffee } from "lucide-react";
import { normalizeImageUrl } from "../data/cafeStore";

export default function StoreLogo({ url, name, size, accentColor, shape = "circle", bottomMargin = true }) {
  const margin = bottomMargin ? "mb-3" : "";
  if (!url) {
    return <Coffee size={Math.min(36, size * 0.45)} className={`mx-auto ${margin}`} style={{ color: accentColor }} />;
  }

  if (shape === "original") {
    return (
      <img
        src={normalizeImageUrl(url)}
        alt={`${name} logo`}
        className={`mx-auto ${margin} object-contain`}
        style={{ maxWidth: `min(${size}px, 100%)`, maxHeight: `${size}px` }}
      />
    );
  }

  if (shape === "fit" || shape === "circle_fit" || shape === "rounded_fit") {
    const rounding = shape === "circle_fit" ? "rounded-full" : shape === "rounded_fit" ? "rounded-xl" : "";
    return (
      <img
        src={normalizeImageUrl(url)}
        alt={`${name} logo`}
        className={`mx-auto ${margin} object-cover ${rounding}`}
        style={{ width: `min(${size}px, 100%)`, height: "auto", aspectRatio: "1 / 1" }}
      />
    );
  }

  return (
    <div
      className={`mx-auto ${margin} flex items-center justify-center bg-white ${shape === "rounded" ? "rounded-xl p-1" : "rounded-full"}`}
      style={{ width: `min(${size}px, 100%)`, aspectRatio: "1 / 1" }}
    >
      <img
        src={normalizeImageUrl(url)}
        alt={`${name} logo`}
        className={shape === "rounded" ? "h-full w-full object-contain" : "h-[70%] w-[70%] object-contain"}
      />
    </div>
  );
}
