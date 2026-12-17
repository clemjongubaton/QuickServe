import StoreLogo from "./StoreLogo";
import StyledStoreName from "./StyledStoreName";
import { getFontFamily } from "../lib/googleFonts";

export default function StoreIdentity({ cafe, preview = false }) {
  const Name = preview ? "p" : "h1";
  const showLogo = cafe.show_logo ?? true;
  const showName = cafe.show_store_name ?? true;
  const logoBelow = cafe.logo_position === "below";
  const logo = showLogo && (
    <StoreLogo
      url={cafe.logo_url}
      name={cafe.name || "Store"}
      size={Number(cafe.logo_size) || 80}
      accentColor={cafe.accent_color || "#E9C99A"}
      shape={cafe.logo_shape}
      bottomMargin={showName}
    />
  );

  return (
    <>
      {!logoBelow && logo}
      <Name
        className={showName ? "font-bold" : "sr-only"}
        style={showName ? {
          fontFamily: getFontFamily(cafe.store_name_font_family),
          fontSize: `${Number(cafe.store_name_font_size) || 30}px`,
          color: cafe.store_name_font_color || "#FFFFFF",
        } : undefined}
      >
        <StyledStoreName name={cafe.name || "Store name"} styles={cafe.name ? cafe.store_name_styles ?? null : null} />
      </Name>
      {logoBelow && logo && <div className={showName ? "mt-3" : ""}>{logo}</div>}
    </>
  );
}
