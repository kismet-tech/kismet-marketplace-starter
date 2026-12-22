import { addFateHint } from "@/lib/site-fate";
import { llmsTxt } from "@kismet-tech/sdk/server";
import { agentEntry, siteOrigin } from "@/lib/agent-site";
import { listHomes } from "../../server/homes";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const [homes, entry] = await Promise.all([listHomes(), agentEntry()]);
  const origin = siteOrigin();
  const sections = [];
  if (entry) {
    sections.push({
      title: "Trip planning",
      entries: [{ name: "Connect an AI agent", url: new URL("/for-agents", origin).href }],
    });
  }
  sections.push({
    title: "Homes",
    entries: homes.map(home => ({
      name: home.name,
      url: new URL("/stays/" + encodeURIComponent(home.slug), origin).href,
      description: home.tagline || home.town,
    })),
  });
  const response = new Response(llmsTxt({
    siteName: process.env.NEXT_PUBLIC_SITE_NAME || "Shore House",
    siteUrl: origin,
    agentEntry: entry,
    sections,
  }), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return addFateHint(request, response, "llms");
}
