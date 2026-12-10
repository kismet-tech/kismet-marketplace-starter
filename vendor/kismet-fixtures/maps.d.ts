import type { ComponentType } from "react";
import type { VacationRentalDetail } from "@kismet-tech/sdk/entities";

export const BookableProductLocationMap: ComponentType<{
  product: VacationRentalDetail;
  basemapUrl: string;
  showHeading?: boolean;
  showNearbyList?: boolean;
  locationMapStyle?: { pinColor: string };
  activeAttractionIndex?: number | null;
  onAttractionSelect?: (index: number) => void;
}>;
export const ResultsMap: ComponentType<{
  basemapUrl: string;
  properties: {
    id: string;
    slug: string;
    name: string;
    collectionSlug?: string;
    geo: { latitude: number; longitude: number };
    heroImageUrl?: string;
    anchorPrice?: number;
    anchorCurrency?: string;
  }[];
  onOpenProperty: (slug: string) => void;
  grayUntilHover?: boolean;
  showMapNotice?: boolean;
}>;
