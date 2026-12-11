import { listLines, readLine } from '../../server/lines';
import { notFound } from "next/navigation";
import { HomeDocument } from "../../src/home-document";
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
  if (path.length === 2 && path[0] === 'groups') {
    const detail = await readLine(path[1]);
    if (!detail) return {};
    const group=detail.group;
    return {title:group.name+' | '+brand,description:group.description,alternates:{canonical:pageUrl(path)},
      openGraph:{title:group.name,url:pageUrl(path),images:group.media.hero ? [group.media.hero.url] : []}};
  }
  const title = home ? home.name + " | " + brand : path[0] === "search" ? "Search homes | " + brand : path[0] === "blog" ? "Guidebook | " + brand : brand;
  const description = home?.shortSummary || home?.tagline || ("Explore vacation homes in " + region + " with " + brand + ".");
  const url = pageUrl(path);
  const image = home?.hero?.url || pageUrl(["og", "default.jpg"]);
  return {title, description, alternates: {canonical: url, ...(home && {types: {"text/markdown": url + ".md"}})},
    openGraph: {title, description, url, images: [image]}, twitter: {card: "summary_large_image", title, description, images: [image]}};
}

function pageGraph(path: string[], home?: Home) {
  const url = pageUrl(path);
  if (home) return {
    "@context": "https://schema.org", "@type": "VacationRental", "@id": url + "#home",
    url, name: home.name, identifier: home.id, image: home.hero?.url, description: home.shortSummary || home.tagline,
    containsPlace: {"@type": "Accommodation", numberOfBedrooms: home.capacity?.bedrooms,
      occupancy: home.capacity?.maxGuests ? {"@type": "QuantitativeValue", value: home.capacity.maxGuests} : undefined},
  };
  return {"@context": "https://schema.org", "@type": "CollectionPage", url, name: brand};
}

export default async function Page({params}: Params) {
  const {path = []} = await params;
  const route = path.join("/");
  const isProperty = path.length === 2 && path[0] === "stays";
  const isLine = path.length === 2 && path[0] === 'groups';
  const detail = isLine ? await readLine(path[1]) : undefined;
  if (isLine && !detail) notFound();
  if (path.length && !isLine && !isProperty && !["search", "blog", "auth/google/return"].includes(route) && !(path.length === 2 && path[0] === "blog")) notFound();
  const [entry, homes, lines] = await Promise.all([agentEntry(), detail ? Promise.resolve(detail.homes) : listHomes(), path.length ? [] : listLines()]);
  const home = isProperty ? homes.find(h => h.slug === path[1]) : undefined;
  if (isProperty && !home) notFound();
  const content = <>
    {path.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(pageGraph(path, home)).replace(/</g, "\\u003c")}} />}
    {path.length === 0 && <noscript><form action="/properties/" method="get">
      <label>Arrival <input name="checkIn" type="date" /></label>
      <label>Departure <input name="checkOut" type="date" /></label>
      <label>Guests <input name="guests" type="number" min="1" /></label>
      <button>Search homes</button>
    </form></noscript>}
    <Storefront homes={homes} lines={lines} selectedLine={detail?.group} planning={entry && {slug: entry.slug, name: entry.name, briefs: entry.briefs}} />
    {home && <nav aria-label="Property resources" className="wrap" style={{paddingBlock: 20}}><a rel="hasReviews" data-kismet-rel="hasReviews" href={pageUrl(["stays", home.slug, "reviews"])}>Guest reviews</a></nav>}
    <Footer name={brand} region={region} year={new Date().getUTCFullYear()} entry={entry} logo={branding.logo} settings={branding.footer} />
  </>;
  return path.length ? content : <HomeDocument origin={siteOrigin()} brand={brand} listings={homes.map(home => {
    const rate = home.pricing?.nightlyFrom;
    return {name: home.name, url: pageUrl(["stays", home.slug]), offers: rate ? {"@type": "Offer", price: rate.amountMinor / 100, priceCurrency: rate.currency} : undefined};
  })}>{content}</HomeDocument>;
}
