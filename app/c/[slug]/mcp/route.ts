import { agentSite } from "@/lib/agent-site";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  return (await agentSite()).mcp(request);
}
