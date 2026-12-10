import { trackEvent } from "@kismet-tech/sdk/events";
import { collection } from "./site";
import type { Home } from "./model";

export function installTracking() {
  if (!collection || process.env.NEXT_PUBLIC_TRACKING_ENABLED !== "true" || document.getElementById("kismet-tracker")) return;
  const script = document.createElement("script");
  script.src = "https://kismet.travel/k.js?c=" + encodeURIComponent(collection);
  script.async = true;
  script.id = "kismet-tracker";
  document.head.appendChild(script);
}
export function viewed(home: Home, exposureDepth: "quickview" | "full") {
  const url = new URLSearchParams(location.search);
  trackEvent("Product Viewed", {
    collectionSlug: collection,
    vacationRentalSlug: home.slug,
    vacationRentalId: home.id,
    vacationRentalName: home.name,
    productType: "vacation_rental",
    exposureDepth,
    checkIn: url.get("checkIn") || undefined,
    checkOut: url.get("checkOut") || undefined,
    guests: Number(url.get("guests")) || undefined,
  });
}
export function openedListing(home: Home) {
  trackEvent("Content Clicked", {
    collectionSlug: collection,
    vacationRentalSlug: home.slug,
    productId: home.id,
    ctaType: "view_full_listing",
    surface: "quickview",
  });
}
export { trackEvent };
