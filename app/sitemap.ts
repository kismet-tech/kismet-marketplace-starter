import { siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../server/homes";
export const dynamic = "force-dynamic";
export default async function sitemap() {
 return ["/","/search","/blog",...(await listHomes()).map(h=>"/stays/"+h.slug)].map(path=>({url:new URL(path,siteOrigin()).href}));
}
