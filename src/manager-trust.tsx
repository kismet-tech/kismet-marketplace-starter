"use client";
import { useEffect, useState } from "react";
import {
  ManagerCard,
  UrlConfigProvider,
  type Manager,
} from "../vendor/kismet-fixtures/manager.js";

const cache = new Map<
  string,
  { expires: number; result: Promise<Manager | null> }
>();
function httpUrl(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    /* Optional link. */
  }
}
function portfolio(slug: string) {
  const hit = cache.get(slug);
  if (hit && hit.expires > Date.now()) return hit.result;
  const result = fetch(
    "https://kismet.travel/vrm/" + encodeURIComponent(slug) + "/portfolio",
    { signal: AbortSignal.timeout(8000), credentials: "omit" },
  )
    .then(async (res): Promise<Manager | null> => {
      if (!res.ok) throw Error("Portfolio unavailable");
      const p = await res.json();
      if (!p.name || p.slug !== slug) return null;
      return {
        slug,
        name: p.name,
        logoUrl: httpUrl(p.logoUrl),
        description: typeof p.description === "string" ? p.description.trim() : undefined,
        headquarters: typeof p.headquartersLocation === "string" ? p.headquartersLocation.trim() : undefined,
        avgRating:
          Number.isFinite(p.portfolioAvgRating) && p.portfolioAvgRating > 0
            ? p.portfolioAvgRating
            : undefined,
        reviewCount:
          Number.isInteger(p.portfolioReviewCount) && p.portfolioReviewCount > 0
            ? p.portfolioReviewCount
            : undefined,
        propertyCount:
          Number.isInteger(p.propertyCount) && p.propertyCount > 0
            ? p.propertyCount
            : undefined,
      };
    })
    .catch(() => {
      cache.delete(slug);
      return null;
    });
  cache.set(slug, { expires: Date.now() + 300_000, result });
  return result;
}
export function ManagerTrust({
  slug,
  name,
  logo,
  description,
  browseHref,
}: {
  slug: string;
  name: string;
  logo?: string;
  description?: string;
  browseHref: string;
}) {
  const [data, setData] = useState<Manager | null>(null);
  useEffect(() => {
    let active = true;
    void portfolio(slug).then((value) => {
      if (active) setData(value);
    });
    return () => {
      active = false;
    };
  }, [slug]);
  const manager = data?.slug === slug ? data : undefined;
  return (
    <div className="manager-strip kismet-scope">
      <UrlConfigProvider
        value={{
          hostResolveHref: (target) =>
            target.pageType === "COLLECTION" ? browseHref : null,
        }}
      >
        <ManagerCard
          manager={{
            ...manager,
            slug,
            name: name || manager?.name || slug,
            logoUrl: logo || manager?.logoUrl,
            description: description || manager?.description,
            browseAllLabel: manager?.propertyCount
              ? `Browse all ${manager.propertyCount} homes`
              : "Browse all homes",
          }}
        />
      </UrlConfigProvider>
    </div>
  );
}
