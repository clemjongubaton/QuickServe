import { useEffect, useState } from "react";

const svgCache = new Map();

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  const normalized = value.length === 3
    ? value.split("").map((part) => part + part).join("")
    : value;

  if (!/^[0-9a-f]{6}$/i.test(normalized)) return null;

  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function toSvgHex(hex) {
  return /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#000000";
}

async function themeSvg(url, theme) {
  const cacheKey = `${url}|${theme.primary}|${theme.accent}|${theme.background}`;
  if (svgCache.has(cacheKey)) return svgCache.get(cacheKey);

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to load SVG");

    let svg = await response.text();

    svg = svg
      .replaceAll("{{PRIMARY}}", toSvgHex(theme.primary))
      .replaceAll("{{ACCENT}}", toSvgHex(theme.accent))
      .replaceAll("{{BACKGROUND}}", toSvgHex(theme.background));

    // For SVG files using the original PH QuickServe palette, recolor them automatically.
    const originalColors = Array.from(svg.matchAll(/#[0-9a-f]{3,8}/gi)).map((match) => match[0].toLowerCase());
    const uniqueColors = [...new Set(originalColors)].filter((color) => !["#fff", "#ffffff", "#000", "#000000"].includes(color));

    if (uniqueColors.includes("#f2e9dc")) {
      svg = svg.replaceAll(/#f2e9dc/gi, theme.background);
    }

    if (uniqueColors.includes("#9a7353")) {
      svg = svg.replaceAll(/#9a7353/gi, theme.primary);
    }

    if (uniqueColors.includes("#d1c1a8")) {
      svg = svg.replaceAll(/#d1c1a8/gi, theme.accent);
    }

    // Use one consistent recoloring rule for every preset SVG.
    // Pure white stays white; dark colors use primary; mid-tone colors use accent.
    const paletteReplacements = {
      "#173b30": theme.primary,
      "#9a7353": theme.primary,
      "#1c274c": theme.primary,
      "#020202": theme.primary,
      "#000000": theme.primary,
      "#000": theme.primary,
      "#333333": theme.accent,
      "#333": theme.accent,
      "#e9c99a": theme.accent,
      "#d1c1a8": theme.accent,
      "#85a9c5": theme.accent,
      "#b6cede": theme.accent,
      "#f7d66d": theme.accent,
      "#f2e9dc": theme.background,
      "#edf3f7": theme.background,
      "#fff2df": theme.background,
    };

    for (const [color, replacement] of Object.entries(paletteReplacements)) {
      svg = svg.replace(new RegExp(color.replace("#", "\\#") + "\\b", "gi"), replacement);
    }

    const remainingColors = [...new Set(Array.from(svg.matchAll(/#[0-9a-f]{3,8}\b/gi), (match) => match[0].toLowerCase()))];

    for (const color of remainingColors) {
      if (["#fff", "#ffffff", "#fffdf8"].includes(color)) continue;

      const rgb = hexToRgb(color);
      if (!rgb) continue;

      const luminance = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
      if (luminance < 150) {
        svg = svg.replace(new RegExp(color.replace("#", "\\#") + "\\b", "gi"), theme.primary);
      } else if (luminance < 230) {
        svg = svg.replace(new RegExp(color.replace("#", "\\#") + "\\b", "gi"), theme.accent);
      }
    }

    const themedUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    svgCache.set(cacheKey, themedUrl);
    return themedUrl;
  } catch {
    return url;
  }
}

export default function ThemedCategoryImage({ src, theme = {}, alt = "", className = "", onError, onLoad }) {
  const primary = theme.primary || "#173B30";
  const accent = theme.accent || "#E9C99A";
  const background = theme.background || "#F7F4ED";
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    let active = true;

    if (/\.svg(?:$|[?#])/i.test(src)) {
      themeSvg(src, { primary, accent, background }).then((nextSrc) => {
        if (active) setResolvedSrc(nextSrc);
      });
    } else {
      setResolvedSrc(src);
    }

    return () => {
      active = false;
    };
  }, [src, primary, accent, background]);

  return <img src={resolvedSrc} alt={alt} className={className} loading="lazy" decoding="async" onError={onError} onLoad={onLoad} />;
}
