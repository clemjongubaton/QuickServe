import { productBadgeClass, productBadges } from "../data/productBadges";

export default function ProductBadge({ type, className = "" }) {
  const { label, backgroundColor, color } = productBadges[type];

  return (
    <span className={`${productBadgeClass} ${className}`} style={{ backgroundColor, color }}>
      {label}
    </span>
  );
}
