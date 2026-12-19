import type { Home } from "./model";
export const sample: Home[] = [
  {
    id: "cove",
    point: [47.429, -120.315],
    slug: "cove-house",
    name: "Cove House",
    town: "North Shore",
    capacity: { bedrooms: 3, maxGuests: 6 },
    tagline: "A cedar retreat on a sheltered cove.",
    hero: {
      url: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=900",
      alt: "A forest home",
    },
    pricing: { nightlyFrom: { currency: "USD", amountMinor: 23500 } },
  },
  {
    id: "lookout",
    point: [47.429, -120.278],
    slug: "the-lookout",
    name: "The Lookout",
    town: "East Bank",
    capacity: { bedrooms: 2, maxGuests: 4 },
    tagline: "A hillside hideaway above the water.",
    hero: {
      url: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800",
      alt: "A house among trees",
    },
  },
];
