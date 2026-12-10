import type { Home } from "./model";
import { sample } from "./sample";
export const connected = process.env.NEXT_PUBLIC_CATALOG_MODE === "connected";
async function pages<T>(
  key: "homes" | "slugs",
  signal: AbortSignal,
  query?: string,
) {
  const url = new URL("/api/catalog", location.origin);
  if (query) url.searchParams.set("q", query);
  const items: T[] = [];
  const seen = new Set<string>();
  for (;;) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw Error("The collection is temporarily unavailable.");
    const page = await response.json();
    if (!Array.isArray(page[key])) throw Error("Invalid collection response");
    items.push(...page[key]);
    if (!page.nextCursor) return items;
    if (seen.has(page.nextCursor)) throw Error("Repeated page");
    seen.add(page.nextCursor);
    url.searchParams.set("cursor", page.nextCursor);
  }
}
export const catalog = (signal: AbortSignal) =>
  connected ? pages<Home>("homes", signal) : Promise.resolve(sample);
export const search = (query: string, signal: AbortSignal) =>
  connected
    ? pages<string>("slugs", signal, query)
    : Promise.resolve(
        sample
          .filter((h) =>
            [h.name, h.town, h.tagline]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
          )
          .map((h) => h.slug),
      );
