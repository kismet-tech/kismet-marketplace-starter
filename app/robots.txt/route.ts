import { addFateHint } from "@/lib/site-fate";
import { agentSite } from "@/lib/agent-site";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
 const response = await (await agentSite()).robots({environment: process.env.KISMET_ENVIRONMENT === "production" ? "production" : "preview"},request);
  return addFateHint(request, response, "robots");
}
