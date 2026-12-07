import { parseProductDescription } from "../data/productDescription";

function renderInline(parts) {
  return parts.map((part, index) => {
    if (part.type === "bold") return <strong key={index}>{renderInline(part.children)}</strong>;
    if (part.type === "italic") return <em key={index}>{renderInline(part.children)}</em>;
    return part.text;
  });
}

export default function FormattedDescription({ value, className = "", style, centered = false }) {
  return (
    <div className={className} style={style}>
      {parseProductDescription(value).map((block, index) => (
        block.type === "list" ? (
          <ul key={index} className={centered ? "list-inside list-disc" : "list-disc pl-5"}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="whitespace-pre-wrap break-words">{renderInline(item)}</li>
            ))}
          </ul>
        ) : (
          <div key={index} className="whitespace-pre-wrap break-words">
            {block.parts.length ? renderInline(block.parts) : <br />}
          </div>
        )
      ))}
    </div>
  );
}
