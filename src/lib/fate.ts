// Server-only draft-1 bridge for the pinned SDK packages predating SDK #843.
// The deployment owns approval and aliases. Never derive either from a request.
const catalog = "/catalog.jsonld";
const manifest = "/.well-known/fate.json";
const noStore = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const alias = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,127}$/i.test(value);

type Home = { id: string; slug: string };
type Source = () => Promise<readonly Home[]>;
type Config = { hasLiveKey: boolean } & Partial<
  Record<
    | "NODE_ENV"
    | "VERCEL"
    | "VERCEL_ENV"
    | "VERCEL_TARGET_ENV"
    | "KISMET_ENVIRONMENT"
    | "KISMET_COLLECTION"
    | "KISMET_CATALOG_VIEW"
    | "KISMET_PRIVATE_SITE"
    | "KISMET_DATA_MODE"
    | "VANILLA_FIXTURE_DIR"
    | "KISMET_FATE_APPROVAL"
    | "KISMET_FATE_STAGE"
    | "NEXT_PUBLIC_CATALOG_MODE"
    | "NEXT_PUBLIC_SITE_URL",
    string | undefined
  >
>;
type Rental = Home & { alias: string };
function exact(value: unknown, keys: string): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).sort().join(",") === keys &&
    keys.split(",").every((key) => Object.hasOwn(value, key))
  );
}
function rental(value: unknown): value is Rental {
  return (
    exact(value, "alias,id,slug") &&
    alias(value.alias) &&
    alias(value.slug) &&
    typeof value.id === "string" &&
    !!value.id.trim()
  );
}

// Use the same decision for the public documents and all three hints.
// Only evaluate published inventory after validating the entire declaration.
async function resolve(host: string | null, read: Source, env: Config) {
  const origin = env.NEXT_PUBLIC_SITE_URL;
  const collection = env.KISMET_COLLECTION;
  const stage = env.KISMET_FATE_STAGE;
  if (
    !origin ||
    !host ||
    !collection ||
    !alias(collection) ||
    /^w-[a-z0-9]{8,24}-/.test(collection) ||
    !env.KISMET_FATE_APPROVAL ||
    !["catalog", "manifest", "advertise"].includes(stage || "") ||
    !/^https:\/\/[a-z0-9.-]+$/.test(origin) ||
    origin !== "https://" + host ||
    !URL.canParse(origin) ||
    new URL(origin).origin !== origin ||
    env.KISMET_ENVIRONMENT !== "production" ||
    (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "production") ||
    (env.VERCEL && env.VERCEL_ENV !== "production") ||
    env.KISMET_PRIVATE_SITE !== undefined ||
    env.VANILLA_FIXTURE_DIR ||
    (env.KISMET_CATALOG_VIEW && env.KISMET_CATALOG_VIEW !== "published") ||
    (env.NODE_ENV !== undefined && env.NODE_ENV !== "production") ||
    (env.VERCEL_TARGET_ENV !== undefined &&
      env.VERCEL_TARGET_ENV !== "production") ||
    (env.KISMET_DATA_MODE !== undefined && env.KISMET_DATA_MODE !== "live") ||
    !env.hasLiveKey ||
    env.NEXT_PUBLIC_CATALOG_MODE !== "connected"
  )
    return null;

  let grant: unknown;
  try {
    grant = JSON.parse(env.KISMET_FATE_APPROVAL);
  } catch {
    return null;
  }
  if (
    !exact(
      grant,
      "collection,operatorApproved,origin,providerAlias,rentals,version",
    ) ||
    grant.operatorApproved !== true ||
    grant.origin !== origin ||
    grant.collection !== collection ||
    grant.version !== "draft-1" ||
    !alias(grant.providerAlias) ||
    !Array.isArray(grant.rentals) ||
    !grant.rentals.length ||
    !grant.rentals.every(rental)
  )
    return null;

  const rentals: Rental[] = grant.rentals;
  const provider = grant.providerAlias;
  const identifiers = new Set([provider, ...rentals.map((row) => row.alias)]);
  if (
    identifiers.size !== rentals.length + 1 ||
    identifiers.has(collection) ||
    new Set(rentals.map((row) => row.id)).size !== rentals.length ||
    new Set(rentals.map((row) => row.slug)).size !== rentals.length
  )
    return null;

  const homes = await read();
  if (
    homes.some(
      (home) => identifiers.has(home.id) || identifiers.has(home.slug),
    ) ||
    !rentals.every((row) =>
      homes.some((home) => home.id === row.id && home.slug === row.slug),
    )
  )
    return null;
  // Project only the Fate rental Service fields. No spread of SDK or grant data.
  const nodes = rentals.map((row) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    identifier: row.alias,
    serviceType: "rental",
    provider: { "@type": "Organization", identifier: provider },
  }));
  return {
    origin,
    stage,
    body:
      nodes.length === 1
        ? nodes[0]
        : { "@context": "https://schema.org", "@graph": nodes },
  };
}

export async function fateResponse(
  request: Request,
  read: Source,
  env: Config,
) {
  const missing = () => new Response(null, { status: 404, headers: noStore });
  const url = new URL(request.url);
  const isCatalog = url.pathname === catalog;
  if (
    (url.pathname !== manifest && !isCatalog) ||
    request.url !== env.NEXT_PUBLIC_SITE_URL + url.pathname ||
    (request.headers.has("host") && request.headers.get("host") !== url.host) ||
    (!isCatalog && env.KISMET_FATE_STAGE === "catalog")
  )
    return missing();
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, {
      status: 405,
      headers: { ...noStore, Allow: "GET, HEAD" },
    });
  try {
    const publication = await resolve(url.host, read, env);
    if (!publication) return missing();
    const body = isCatalog
      ? publication.body
      : { version: "draft-1", capabilities: { catalog } };
    const mime = isCatalog ? "application/ld+json" : "application/json";
    return new Response(
      request.method === "HEAD" ? null : JSON.stringify(body),
      {
        headers: { ...noStore, "Content-Type": mime + "; charset=utf-8" },
      },
    );
  } catch {
    return new Response(null, { status: 503, headers: noStore });
  }
}

export async function fateHints(
  host: string | null,
  read: Source,
  env: Config,
) {
  if (env.KISMET_FATE_STAGE !== "advertise") return null;
  const publication = await resolve(host, read, env).catch(() => null);
  if (!publication) return null;
  const href = publication.origin + manifest;
  return {
    link: {
      rel: "describedby",
      type: "application/json",
      title: "Fate merchant manifest",
      href,
    },
    robots: "# Fate-Manifest: " + href,
    llms:
      "- [Fate merchant manifest](" +
      href +
      "): Discover the merchant’s public catalog. No transaction permission.",
  };
}

export function withHint(body: string, hint?: string) {
  return hint ? body.trimEnd() + "\n\n" + hint + "\n" : body;
}
