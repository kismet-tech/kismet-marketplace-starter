import type { QuickViewVacationRentalSummary } from "@kismet-tech/sdk/react";
import type { VacationRentalSummary } from "@kismet-tech/sdk/contracts";

export interface Home extends QuickViewVacationRentalSummary {
  id: string;
  town: string;
  point?: [number, number];
}
export function toHome(row: VacationRentalSummary): Home {
  const photo = row.media?.hero;
  return {
    point: row.location?.geo
      ? [row.location.geo.latitude, row.location.geo.longitude]
      : undefined,
    id: row.id,
    slug: row.slug,
    name: row.name,
    town: row.location?.locality ?? "",
    tagline: row.tagline ?? undefined,
    shortSummary: row.shortSummary ?? undefined,
    hero: photo ? { url: photo.url, alt: photo.alt || row.name } : undefined,
    capacity: {
      bedrooms: row.capacity.bedrooms ?? undefined,
      bathrooms: row.capacity.bathrooms ?? undefined,
      maxGuests: row.capacity.maxGuests ?? undefined,
    },
    pricing: { nightlyFrom: row.pricing?.nightlyFrom ?? null },
    location: {
      locality: row.location?.locality ?? undefined,
      region: row.location?.region ?? undefined,
    },
    amenityHighlights: row.amenityHighlights ?? [],
  };
}
export function price(home: Home) {
  const rate = home.pricing?.nightlyFrom;
  return (
    rate &&
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: rate.currency,
      maximumFractionDigits: Number.isInteger(rate.amountMinor / 100) ? 0 : 2,
    }).format(rate.amountMinor / 100)
  );
}
