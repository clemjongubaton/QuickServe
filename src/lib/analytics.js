const CONTAINER_ID = "GTM-PPPJ2MMC";

export function initializeAnalytics() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER_ID}`;
  document.head.appendChild(script);
}

export function trackStoreView(pathname) {
  window.dataLayer.push({
    event: "store_page_view",
    store_page_location: `${window.location.origin}${pathname}`,
  });
}
