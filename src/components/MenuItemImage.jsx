import { UtensilsCrossed } from "lucide-react";
import ThemedCategoryImage from "./ThemedCategoryImage";

export default function MenuItemImage({ src, hasItemImage, orientation, available, theme, alt, onError, onLoad }) {
  const height = orientation === "portrait" ? "h-64" : "h-44";
  const soldOutStyle = available ? "" : "grayscale opacity-75";

  if (!src) {
    return (
      <div className={`${height} bg-[#E9E3D5] flex items-center justify-center ${soldOutStyle}`}>
        <UtensilsCrossed size={40} className="text-[#A58D6D]" />
      </div>
    );
  }

  return (
    <ThemedCategoryImage
      src={src}
      theme={theme}
      alt={alt}
      onError={onError}
      onLoad={onLoad}
      className={`w-full ${hasItemImage ? (orientation === "portrait" ? "object-contain bg-white p-2" : "object-cover") : "object-scale-down bg-white p-2"} ${height} ${soldOutStyle}`}
    />
  );
}
