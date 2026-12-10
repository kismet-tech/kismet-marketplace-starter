import type { ComponentType, PropsWithChildren } from "react";
export interface Manager {
  name: string;
  slug: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  headquarters?: string;
  propertyCount?: number;
  avgRating?: number;
  reviewCount?: number;
  browseAllLabel?: string;
}
export const ManagerCard: ComponentType<{ manager: Manager }>;
export const UrlConfigProvider: ComponentType<
  PropsWithChildren<{
    value: { hostResolveHref: (target: { pageType: string }) => string | null };
  }>
>;
