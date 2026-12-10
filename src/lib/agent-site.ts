import { cache } from "react";
import { createKismetNextPageAdapter } from "@kismet-tech/sdk/next";
import { resolveAgentEntry } from "@kismet-tech/sdk/server";

export function siteOrigin() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || (host ? "https://" + host : "http://localhost:3000")).origin;
}

export const agentEntry = cache(async () => {
  const collectionSlug = process.env.KISMET_COLLECTION;
  if (!collectionSlug) return null;
  return resolveAgentEntry({ host: siteOrigin(), collectionSlug, collectionName: process.env.NEXT_PUBLIC_SITE_NAME || collectionSlug });
});

export async function agentSite() {
  const entry = await agentEntry();
  return createKismetNextPageAdapter({
    name: process.env.NEXT_PUBLIC_SITE_NAME || entry?.name || "Stay Collection",
    origin: siteOrigin(), pages: [], collectionSlug: process.env.KISMET_COLLECTION || undefined,
  }, {agentEntry: entry});
}
