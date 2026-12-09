import { useEffect, useRef, useState } from "react";
import ThemedCategoryImage from "./ThemedCategoryImage";

export default function CategoryImagePicker({ category, value, presets, theme, onSelect, onClose }) {
  const dialogRef = useRef(null);
  const [search, setSearch] = useState("");
  const [customUrl, setCustomUrl] = useState(
    Object.values(presets).includes(value) ? "" : value,
  );
  const matchingPresets = Object.entries(presets).filter(([name]) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  const chooseImage = (url) => {
    onSelect(url);
    dialogRef.current.close();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="category-image-picker-title"
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 text-[#263B32] shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id="category-image-picker-title" className="text-lg font-bold">Choose image for {category}</h3>
          <p className="mt-1 text-sm text-gray-600">Used as a default for menu items without an image.</p>
        </div>
        <button type="button" onClick={() => dialogRef.current.close()} aria-label="Close image picker" className="rounded border px-3 py-1 text-lg">×</button>
      </div>

      <label className="mt-4 block text-sm font-medium">
        Search preset images
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search images..." className="mt-2 h-11 w-full rounded-lg border px-3 font-normal" />
      </label>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {matchingPresets.map(([name, url]) => (
          <button
            key={name}
            type="button"
            onClick={() => chooseImage(url)}
            aria-pressed={value === url}
            className="rounded-lg border p-2 text-center text-xs hover:bg-gray-50 aria-pressed:border-[#173B30] aria-pressed:ring-2 aria-pressed:ring-[#173B30]"
          >
            <ThemedCategoryImage src={url} theme={theme} alt="" className="mx-auto h-14 w-full object-contain" />
            <span className="mt-1 block break-words">{name}</span>
          </button>
        ))}
      </div>
      {matchingPresets.length === 0 && <p className="mt-3 text-sm text-gray-600">No matching images.</p>}

      <form className="mt-5 border-t pt-4" onSubmit={(event) => { event.preventDefault(); chooseImage(customUrl.trim()); }}>
        <label className="block text-sm font-medium">
          Or use a custom image URL
          <input type="url" required value={customUrl} onChange={(event) => setCustomUrl(event.target.value)} placeholder="https://example.com/image.png" className="mt-2 h-11 w-full rounded-lg border px-3 font-normal" />
        </label>
        <p className="mt-1 text-xs text-gray-500">Use a publicly accessible image link, including a public Google Drive link.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="submit" className="rounded-lg bg-[#173B30] px-4 py-2 text-sm text-white">Use image</button>
        </div>
      </form>
      <p className="mt-4 text-xs text-gray-500">Save Categories to publish your changes.</p>
    </dialog>
  );
}
