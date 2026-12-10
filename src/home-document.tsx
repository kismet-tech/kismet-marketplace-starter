"use client";
import type { ReactNode } from "react";
import { definePage, defineSite, KismetPageType, Kismet } from "@kismet-tech/sdk/react";

type Props = {origin: string; brand: string; listings: {name: string; url: string; offers?: {"@type": "Offer"; price: number; priceCurrency: string}}[]; children: ReactNode};

export function HomeDocument({origin, brand, listings, children}: Props) {
  const url = new URL("/", origin).href;
  const site = defineSite({name: brand, origin, pages: [], defaultShareImage: {url: new URL("/og/default.jpg", origin).href, width: 1200, height: 630}});
  const page = definePage({type: KismetPageType.HOMEPAGE, canonicalUrl: url, title: brand, data: {featuredRentals: []}});
  return <Kismet.Page site={site} page={page} jsonLd={{replaceGeneratedGraph: {
    "@context": "https://schema.org", "@graph": [
      {"@type": "WebSite", "@id": url + "#website", name: brand, url, potentialAction: {"@type": "SearchAction", target: {"@type": "EntryPoint", urlTemplate: new URL("/search", origin).href + "?q={search_term_string}", actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"]}, "query-input": "required name=search_term_string"}},
      {"@type": "ItemList", numberOfItems: listings.length, itemListElement: listings.map((listing, index) => ({"@type": "ListItem", position: index + 1, name: listing.name, url: listing.url, item: {"@type": "VacationRental", ...listing}}))}
    ]}}}>{children}</Kismet.Page>;
}
