import { agentSite } from "@/lib/agent-site";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return (await agentSite()).poppyProtectedResource(request);
}
