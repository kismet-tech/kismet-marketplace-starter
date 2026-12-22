import "server-only";
import { headers } from "next/headers";
import { fateHints, fateResponse, withHint } from "./fate";
import { listHomes } from "../../server/homes";

const published = listHomes;

const config = () => ({
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_TARGET_ENV: process.env.VERCEL_TARGET_ENV,
  KISMET_ENVIRONMENT: process.env.KISMET_ENVIRONMENT,
  KISMET_COLLECTION: process.env.KISMET_COLLECTION,
  KISMET_CATALOG_VIEW: process.env.KISMET_CATALOG_VIEW,
  KISMET_PRIVATE_SITE: process.env.KISMET_PRIVATE_SITE,
  KISMET_DATA_MODE: process.env.KISMET_DATA_MODE,
  VANILLA_FIXTURE_DIR: process.env.VANILLA_FIXTURE_DIR,
  KISMET_FATE_APPROVAL: process.env.KISMET_FATE_APPROVAL,
  KISMET_FATE_STAGE: process.env.KISMET_FATE_STAGE,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  hasLiveKey:
    process.env.KISMET_SERVER_KEY?.startsWith("kismet_sk_live_") === true,
  NEXT_PUBLIC_CATALOG_MODE: process.env.NEXT_PUBLIC_CATALOG_MODE,
});

export function serveFate(request: Request) {
  return fateResponse(request, published, config());
}

export async function fateLink() {
  if (process.env.KISMET_FATE_STAGE !== "advertise") return null;
  const host = (await headers()).get("host");
  return (await fateHints(host, published, config()))?.link;
}

export async function addFateHint(
  request: Request,
  response: Response,
  kind: "robots" | "llms",
) {
  if (!response.ok || process.env.KISMET_FATE_STAGE !== "advertise")
    return response;
  const url = new URL(request.url);
  if (
    url.origin !== process.env.NEXT_PUBLIC_SITE_URL ||
    (request.headers.has("host") && request.headers.get("host") !== url.host)
  )
    return response;
  const hints = await fateHints(url.host, published, config());
  if (!hints) return response;
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("etag");
  headers.set("Cache-Control", "private, no-store");
  return new Response(withHint(await response.text(), hints[kind]), {
    headers,
  });
}
