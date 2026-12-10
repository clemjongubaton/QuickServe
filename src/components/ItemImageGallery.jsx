import { useState } from "react";
import MenuItemImage from "./MenuItemImage";

export default function ItemImageGallery({ images, ...imageProps }) {
  const [index, setIndex] = useState(0);

  if (images.length < 2) return <MenuItemImage src={images[0]} {...imageProps} />;

  return (
    <div className="relative">
      <div
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          setIndex(Math.round(scrollLeft / clientWidth));
        }}
        aria-label={`${imageProps.alt} images`}
        role="group"
      >
        {images.map((src, position) => (
          <div key={src} className="w-full shrink-0 snap-center" aria-label={`Image ${position + 1} of ${images.length}`}>
            <MenuItemImage src={src} {...imageProps} hasItemImage />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1.5" aria-hidden="true">
        {images.map((src, position) => (
          <span key={src} className={`h-2 w-2 rounded-full ${position === index ? "bg-white shadow" : "bg-white/50"}`} />
        ))}
      </div>
    </div>
  );
}
