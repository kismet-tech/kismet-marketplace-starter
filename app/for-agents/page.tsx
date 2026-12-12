import { notFound } from "next/navigation";
import { agentEntry, siteOrigin } from "@/lib/agent-site";
import { brand } from "@/site";
import styles from "./storefront.module.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Plan with an AI agent | " + brand,
  alternates: { canonical: new URL("/for-agents", siteOrigin()).href },
};

export default async function ForAgentsPage() {
  const entry = await agentEntry();
  if (!entry) notFound();

  return (
    <main className={styles.card}>
      <a href="/">← {entry.name}</a>
      <h1>Plan with an AI agent</h1>
      <p>Explore {entry.name} homes and check dates with your preferred assistant.</p>
      <a className={styles.action} href={entry.chatgptUrl}>Open in ChatGPT</a>

      <section>
        <h2>Connect an MCP client</h2>
        <p>Copy this server URL into a client that supports Streamable HTTP.</p>
        <code>{entry.mcpUrl}</code>
        <a href={entry.forAgentsUrl}>Connector setup from Kismet</a>
      </section>

      <nav aria-label="Storefront resources">
        <a href="/llms.txt">Home directory</a>
        <a href="/.well-known/mcp.json">MCP server card</a>
      </nav>
    </main>
  );
}
