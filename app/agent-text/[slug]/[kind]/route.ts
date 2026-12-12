import { publishedNights } from "../../../../server/nightly-rates";
import { vacationRentalMarkdown } from "@kismet-tech/sdk/server";
import { siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../../../../server/homes";
export async function GET(_request: Request, {params}: {params: Promise<{slug:string;kind:string}>}) {
 const {slug,kind}=await params;
 if (!["property","rates"].includes(kind)) return new Response(null,{status:404});
 const homes=await listHomes();
 const home=homes.find(h=>h.slug===slug);
 if (!home) return new Response(null,{status:404});
 const canonicalUrl=new URL("/stays/"+encodeURIComponent(slug),siteOrigin()).href;
 const headers={"content-type":"text/markdown; charset=utf-8","cache-control":"private, no-store"};
 if(kind==="property") return new Response(vacationRentalMarkdown({name:home.name,canonicalUrl,description:home.shortSummary || home.tagline,bedrooms:home.capacity?.bedrooms,bathrooms:home.capacity?.bathrooms,maxGuests:home.capacity?.maxGuests,locality:home.town,imageUrls:home.hero?[home.hero.url]:[]})+"\n[Rates and availability]("+canonicalUrl+"/rates.md)\n",{headers});
 const nights = await publishedNights(home.id).catch(() => null);
 if (!nights) return new Response("Nightly availability is unavailable.", {status:503, headers});
 const lines = nights.map(night => [night.date, night.availability, night.nightlyRate].join(" | "));
 return new Response(["# "+home.name+" — nightly availability","Indicative nightly prices. Taxes and fees are confirmed with the final quote.","Date | Availability | Nightly rate","--- | --- | ---",...lines].join("\n"),{headers});
}
