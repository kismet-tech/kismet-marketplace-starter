import { type NextRequest, NextResponse } from "next/server";

function prefersMarkdown(accept: string): boolean {
  const quality = (mediaType: string) => {
    let best = 0;
    for (const item of accept.toLowerCase().split(",")) {
      const [type, ...parameters] = item.trim().split(";");
      if (type.trim() !== mediaType) continue;
      const weight = parameters.map(value => value.trim()).find(value => value.startsWith("q="));
      const q = weight === undefined ? 1 : Number(weight.slice(2));
      if (q >= 0 && q <= 1) best = Math.max(best, q);
    }
    return best;
  };
  const markdown = quality("text/markdown");
  return markdown > 0 && markdown >= quality("text/html");
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, "");
  if (!["GET", "HEAD"].includes(request.method) || pathname.endsWith(".md")) return NextResponse.next();

  const markdown = !request.headers.has("rsc") && prefersMarkdown(request.headers.get("accept") || "");
  const twin = request.nextUrl.clone();
  // Serve the representation on the requested URL. Reuse the direct twin's
  // handler rather than relying on a client to follow a redirect or a second rewrite.
  twin.pathname = "/agent-text/" + pathname.slice("/stays/".length) + "/property";
  const response = markdown ? NextResponse.rewrite(twin) : NextResponse.next();
  response.headers.append("Vary", "Accept, User-Agent");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: "/stays/:slug" };
