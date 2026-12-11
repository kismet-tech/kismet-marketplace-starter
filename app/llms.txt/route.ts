import {listLines} from '../../server/lines';
import { llmsTxt } from "@kismet-tech/sdk/server";
import { agentEntry, siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../../server/homes";
export const dynamic = "force-dynamic";
export async function GET() {
 const homes = await listHomes();
 return new Response(llmsTxt({siteName:process.env.NEXT_PUBLIC_SITE_NAME || "Shore House",siteUrl:siteOrigin(),agentEntry:await agentEntry(),sections:[{title:"Destinations and collections",entries:(await listLines()).map(g=>({name:g.name,url:new URL("/groups/"+g.slug,siteOrigin()).href}))},{title:"Homes",entries:homes.map(h=>({name:h.name,url:new URL("/stays/"+h.slug,siteOrigin()).href,description:h.tagline || h.town}))}]}),{headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
