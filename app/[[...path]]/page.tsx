import { notFound } from "next/navigation";
import { AgentMarks } from "@/agent-components";
import Storefront from "../storefront";
import { Footer } from "../../src/footer";
import { branding } from "../../src/branding";
import { brand, region } from "../../src/site";
import type { Home } from "../../src/model";
import { agentEntry, siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../../server/homes";

export const dynamic = "force-dynamic";
type Params = {params: Promise<{path?: string[]}>};
const pageUrl = (path: string[]) => new URL("/" + path.map(encodeURIComponent).join("/"), siteOrigin()).href;

export async function generateMetadata({params}: Params) {
  const {path = []} = await params;
  const home = path[0] === "stays" ? (await listHomes()).find(h => h.slug === path[1]) : undefined;
  const title = home ? home.name + " | " + brand : path[0] === "search" ? "Search homes | " + brand : path[0] === "blog" ? "Guidebook | " + brand : brand;
  const description = home?.shortSummary || home?.tagline || ("Explore vacation homes in " + region + " with " + brand + ".");
  const url = pageUrl(path);
  const image = home?.hero?.url || pageUrl(["og", "default.jpg"]);
  return {title, description, alternates: {canonical: url, ...(home && {types: {"text/markdown": url + ".md"}})},
    openGraph: {title, description, url, images: [image]}, twitter: {card: "summary_large_image", title, description, images: [image]}};
}

function pageGraph(homes: Home[], path: string[], home?: Home) {
  const url = pageUrl(path);
  if (home) return {
    "@context": "https://schema.org", "@type": "VacationRental", "@id": url + "#home",
    url, name: home.name, identifier: home.id, image: home.hero?.url, description: home.shortSummary || home.tagline,
    containsPlace: {"@type": "Accommodation", numberOfBedrooms: home.capacity?.bedrooms,
      occupancy: home.capacity?.maxGuests ? {"@type": "QuantitativeValue", value: home.capacity.maxGuests} : undefined},
  };
  if (path.length) return {"@context": "https://schema.org", "@type": "CollectionPage", url, name: brand};
  return {"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "@id": url + "#website", name: brand, url, potentialAction: {
      "@type": "SearchAction", target: pageUrl(["search"]) + "?q={search_term_string}", "query-input": "required name=search_term_string"}},
    {"@type": "ItemList", itemListElement: homes.map((h, index) => ({
      "@type": "ListItem", position: index + 1, name: h.name, url: pageUrl(["stays", h.slug])}))}
  ]};
}

export default async function Page({params}: Params) {
  const {path = []} = await params;
  const route = path.join("/");
  const isProperty = path.length === 2 && path[0] === "stays";
  if (path.length && !isProperty && !["search", "blog", "auth/google/return"].includes(route) && !(path.length === 2 && path[0] === "blog")) notFound();
  const [entry, homes] = await Promise.all([agentEntry(), listHomes()]);
  const home = isProperty ? homes.find(h => h.slug === path[1]) : undefined;
  if (isProperty && !home) notFound();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(pageGraph(homes, path, home)).replace(/</g, "\\u003c")}} />
    {path.length === 0 && <noscript><form action="/properties/" method="get">
      <label>Arrival <input name="checkIn" type="date" /></label>
      <label>Departure <input name="checkOut" type="date" /></label>
      <label>Guests <input name="guests" type="number" min="1" /></label>
      <button>Search homes</button>
    </form></noscript>}
    <Storefront homes={homes} />
    {home && <nav aria-label="Property resources" className="wrap" style={{paddingBlock: 20}}><a rel="hasReviews" data-kismet-rel="hasReviews" href={pageUrl(["stays", home.slug, "reviews"])}>Guest reviews</a></nav>}
    {entry && <AgentMarks kind={home ? "property" : "collection"} collectionSlug={entry.slug} collectionName={entry.name} briefs={entry.briefs} homeName={home?.name} />}
    <Footer name={brand} region={region} year={new Date().getUTCFullYear()} entry={entry} logo={branding.logo} settings={branding.footer} />
  </>;
}
