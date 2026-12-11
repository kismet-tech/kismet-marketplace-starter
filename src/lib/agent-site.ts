import { cache } from "react";
import { createKismetNextPageAdapter } from "@kismet-tech/sdk/next";
import { resolveAgentEntry } from "@kismet-tech/sdk/server";

export function siteOrigin() {
  const host = process.env.VERCEL_ENV === "preview"
    ? process.env.VERCEL_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || (host ? "https://" + host : "http://localhost:3000")).origin;
}

export const agentEntry = cache(async () => {
  const collectionSlug = process.env.KISMET_COLLECTION;
  if (!collectionSlug) return null;
  const entry = await resolveAgentEntry({
    host: siteOrigin(),
    collectionSlug,
    collectionName: process.env.NEXT_PUBLIC_SITE_NAME || collectionSlug,
  });
  return entry?.slug === collectionSlug ? entry : null;
});

export async function agentSite() {
  const entry = await agentEntry();
  return createKismetNextPageAdapter({
    name: process.env.NEXT_PUBLIC_SITE_NAME || entry?.name || "Stay Collection",
    origin: siteOrigin(), defaultShareImage: {url: new URL("/og/default.jpg",siteOrigin()).href,width:1200,height:630}, pages: [], collectionSlug: process.env.KISMET_COLLECTION || undefined,
  }, {agentEntry: entry});
}
