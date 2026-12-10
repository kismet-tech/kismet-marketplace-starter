import type { ReactNode } from "react";
export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><head><link rel="mcp-server" href="/.well-known/mcp.json" /></head><body>{children}</body></html>;
}
