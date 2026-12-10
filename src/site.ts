export const brand = process.env.NEXT_PUBLIC_SITE_NAME || "Shore House";
export const region = process.env.NEXT_PUBLIC_SITE_REGION || "North Shore";
export const collection = process.env.NEXT_PUBLIC_KISMET_COLLECTION || "";
export interface Story {
  slug: string;
  title: string;
  region: string;
  image: string;
  guide: string;
  intro: string;
  sections: { title: string; body: string }[];
}

export const basemapUrl = process.env.NEXT_PUBLIC_KISMET_BASEMAP_URL || "https://maps.kismet.travel/v1";
