import { agentSite } from "@/lib/agent-site";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  if (process.env.KISMET_INSTALLATION_ENVIRONMENT === "TEST") {
    return new Response(null, {status: 404, headers: {"Cache-Control": "no-store"}});
  }
  return (await agentSite()).poppyDiscovery(request);
}
