import type { IncomingMessage, ServerResponse } from "node:http";
import { createKismetClient } from "@kismet-tech/sdk/server";
import type { Article } from "@kismet-tech/sdk/entities";
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end();
    return;
  }
  const { KISMET_SERVER_KEY: apiKey, KISMET_COLLECTION: collection } =
    process.env;
  if (!apiKey || !collection) {
    res.statusCode = 503;
    res.end('{"error":"Guidebook is unavailable"}');
    return;
  }
  try {
    const client = createKismetClient({
      apiKey,
      collection,
      baseUrl: "https://api.ksmt.app/v1",
    });
    let cursor: string | undefined;
    const seen = new Set<string>(),
      items: Article[] = [];
    do {
      const page = await client.article.list({
        limit: 25,
        cursor,
        category: process.env.KISMET_ARTICLE_CATEGORY || undefined,
      });
      for (let i = 0; i < page.data.length; i += 5)
        items.push(
          ...(await Promise.all(
            page.data.slice(i, i + 5).map((s) => client.article.get(s.id)),
          )),
        );
      cursor = page.page.nextCursor || undefined;
      if (cursor && seen.has(cursor)) throw Error("Repeated cursor");
      if (cursor) seen.add(cursor);
    } while (cursor);
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=120, stale-while-revalidate=300",
    );
    res.end(JSON.stringify(items));
  } catch {
    res.statusCode = 503;
    res.end('{"error":"Guidebook is unavailable"}');
  }
}
