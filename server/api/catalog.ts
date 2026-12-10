import { createKismetClient } from "@kismet-tech/sdk/server";
import type { IncomingMessage, ServerResponse } from "node:http";
import { toHome } from "../../src/model";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const url = new URL(req.url || "/", "http://localhost");
  const query = url.searchParams.get("q")?.trim();
  const cursor = url.searchParams.get("cursor") || undefined;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "GET" ||
    (query && (query.length < 2 || query.length > 500)) ||
    (cursor && cursor.length > 2048)
  ) {
    res.statusCode = 400;
    res.end('{"error":"Invalid request"}');
    return;
  }
  try {
    const { KISMET_SERVER_KEY: apiKey, KISMET_COLLECTION: collection } =
      process.env;
    if (!apiKey || !collection) throw Error("Missing collection configuration");
    const client = createKismetClient({
      apiKey,
      collection,
      baseUrl: "https://api.ksmt.app/v1",
    });
    const id = url.searchParams.get("home");
    if (id) {
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
        res.statusCode = 400;
        res.end('{"error":"Invalid home"}');
        return;
      }
      const view =
        process.env.KISMET_CATALOG_VIEW === "staging" ? "staging" : "published";
      const body = url.searchParams.has("calendar")
        ? await client.vacationRental.calendar.get(id, { view })
        : { data: await client.vacationRental.get(id, { view }) };
      res.end(JSON.stringify(body));
      return;
    }
    if (query) {
      const page = await client.bookableProduct.search({
        query,
        limit: 50,
        cursor,
      });
      res.end(
        JSON.stringify({
          slugs: page.ranked
            .filter((hit) => hit.matched !== false)
            .map((hit) => hit.product.slug),
          nextCursor: page.page?.nextCursor,
        }),
      );
      return;
    }
    const page = await client.vacationRental.list({
      limit: 50,
      cursor,
      view:
        process.env.KISMET_CATALOG_VIEW === "staging" ? "staging" : "published",
    });
    res.end(
      JSON.stringify({
        homes: page.data.map(toHome),
        nextCursor: page.page.nextCursor,
      }),
    );
  } catch {
    res.statusCode = 503;
    res.end('{"error":"Collection temporarily unavailable"}');
  }
}
