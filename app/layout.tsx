import { fateLink } from "@/lib/site-fate";
import type { ReactNode } from "react";
export default async function Layout({children}: {children: ReactNode}) {
  const fate = await fateLink();
  return <html lang="en"><head>{fate && <link {...fate} />}<link rel="mcp-server" href="/.well-known/mcp.json" /></head><body>{children}</body></html>;
}
