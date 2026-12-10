import { agentSite } from "@/lib/agent-site";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
 return (await agentSite()).robots({environment: process.env.KISMET_ENVIRONMENT === "production" ? "production" : "preview"},request);
}
