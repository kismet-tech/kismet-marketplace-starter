import { notFound } from "next/navigation";
import { AgentMarks } from "@kismet-tech/sdk/react";
import Storefront from "../storefront";
import { Footer } from "../../src/footer";
import { branding } from "../../src/branding";
import { brand, region } from "../../src/site";
import { agentEntry, siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../../server/homes";
export const dynamic = "force-dynamic";
export default async function Page({params}:{params:Promise<{path?:string[]}>}) {
 const {path=[]}=await params;
 const entry=await agentEntry();
 const isHome=path.length===2 && path[0]==="stays";
 if (path.length && !isHome && !["search","blog","auth/google/return"].includes(path.join("/")) && !(path.length===2 && path[0]==="blog")) notFound();
 const homes = await listHomes();
 const home=isHome ? homes.find(h=>h.slug===path[1]) : undefined;
 if(isHome && !home) notFound();
 const schema = home ? {"@context":"https://schema.org","@type":"VacationRental",name:home.name,identifier:home.id,image:home.hero?.url,url:new URL("/stays/"+home.slug,siteOrigin()).href,description:home.shortSummary || home.tagline} : {"@context":"https://schema.org","@type":"Organization",name:brand,url:siteOrigin(),subjectOf:entry?.forAgentsUrl};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\u003c")}}/><Storefront homes={homes}/>{entry && <AgentMarks kind={home?"property":"collection"} collectionSlug={entry.slug} collectionName={entry.name} briefs={entry.briefs} homeName={home?.name}/>}<Footer name={brand} region={region} year={new Date().getUTCFullYear()} entry={entry} logo={branding.logo} settings={branding.footer}/></>;
}
