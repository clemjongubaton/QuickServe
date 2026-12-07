import { useEffect, useState } from "react";
import { getGoogleFontName, getGoogleFontUrl, isValidGoogleFontName } from "./googleFonts";

export default function useGoogleFont(value) {
  const [result, setResult] = useState({ value: null, status: "loading" });
  const name = getGoogleFontName(value);

  useEffect(() => {
    if (name === null || !isValidGoogleFontName(name)) return;

    let link;
    const timer = window.setTimeout(() => {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = getGoogleFontUrl(name);
      link.onload = () => setResult({ value, status: "loaded" });
      link.onerror = () => {
        console.warn(`Unable to load Google Font: ${name}`);
        setResult({ value, status: "error" });
      };
      document.head.appendChild(link);
    }, 500);

    return () => {
      window.clearTimeout(timer);
      if (link) {
        link.onload = null;
        link.onerror = null;
        link.remove();
      }
    };
  }, [name, value]);

  if (name === null) return "loaded";
  if (!isValidGoogleFontName(name)) return "invalid";
  return result.value === value ? result.status : "loading";
}
