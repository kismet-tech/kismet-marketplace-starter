import {listLines} from '../server/lines';
import { siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../server/homes";
export const dynamic = "force-dynamic";
export default async function sitemap() {
 return ["/","/search","/blog",...(await listLines()).map(g=>"/groups/"+g.slug),...(await listHomes()).map(h=>"/stays/"+h.slug)].map(path=>({url:new URL(path,siteOrigin()).href}));
}
