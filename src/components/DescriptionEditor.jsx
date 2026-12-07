import { useRef } from "react";
import { formatProductDescription } from "../data/productDescription";
import FormattedDescription from "./FormattedDescription";

export default function DescriptionEditor({ id, label, value, onChange, className = "" }) {
  const descriptionRef = useRef(null);

  const formatDescription = (format) => {
    const input = descriptionRef.current;
    const result = formatProductDescription(value, input.selectionStart, input.selectionEnd, format);
    onChange(result.value);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(result.start, result.end);
    });
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => formatDescription("bold")} className="rounded border px-3 py-1 text-sm font-bold">Bold</button>
        <button type="button" onClick={() => formatDescription("italic")} className="rounded border px-3 py-1 text-sm italic">Italic</button>
        <button type="button" onClick={() => formatDescription("bullet")} className="rounded border px-3 py-1 text-sm">Bullet list</button>
      </div>
      <textarea
        id={id}
        ref={descriptionRef}
        name="description"
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="mt-2 w-full rounded-lg border p-3"
      />
      <p className="mt-1 text-xs text-gray-500">Select text to format it. Use Enter for a new line; begin a line with - for a bullet.</p>
      {value && (
        <div className="mt-3 rounded-lg border p-3">
          <p className="text-xs font-medium text-gray-500">Description preview</p>
          <FormattedDescription value={value} className="mt-2 text-sm text-gray-500" />
        </div>
      )}
    </div>
  );
}
