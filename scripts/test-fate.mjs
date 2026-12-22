import test from "node:test";
import assert from "node:assert/strict";
import { fateResponse, fateHints, withHint } from "../src/lib/fate.ts";

const origin = "https://stays.example",
  host = "stays.example";
const path = "/.well-known/fate.json",
  catalog = "/catalog.jsonld";
const item = { id: "internal-1", slug: "bay", alias: "approved-bay" };
const grant = {
  operatorApproved: true,
  origin,
  collection: "operator",
  version: "draft-1",
  providerAlias: "approved-brand",
  rentals: [item],
};
const env = {
  KISMET_FATE_STAGE: "advertise",
  KISMET_FATE_APPROVAL: JSON.stringify(grant),
  KISMET_ENVIRONMENT: "production",
  VERCEL_ENV: "production",
  NEXT_PUBLIC_SITE_URL: origin,
  KISMET_COLLECTION: "operator",
  hasLiveKey: true,
  NEXT_PUBLIC_CATALOG_MODE: "connected",
};
const homes = async () => [
  { ...item, email: "private@example.invalid", price: 42, privateOffer: true },
  { id: "internal-2", slug: "grove" },
];
const read = (route, config = env, source = homes, method = "GET") =>
  fateResponse(new Request(origin + route, { method }), source, config);
test("closed without production, exact approval and published source", async () => {
  let reads = 0;
  const unexpected = async () => {
    reads++;
    return homes();
  };
  for (const override of [
    { KISMET_FATE_STAGE: undefined },
    { KISMET_FATE_STAGE: "on" },
    { KISMET_ENVIRONMENT: "preview" },
    { VERCEL_ENV: "preview" },
    { KISMET_PRIVATE_SITE: "true" },
    { VANILLA_FIXTURE_DIR: "fixture" },
    { KISMET_COLLECTION: "w-abcdefgh-private" },
    { KISMET_COLLECTION: "other" },
    { NEXT_PUBLIC_CATALOG_MODE: "sample" },
    { NEXT_PUBLIC_CATALOG_MODE: "replay" },
    { KISMET_CATALOG_VIEW: "staging" },
    { hasLiveKey: false },
    { NODE_ENV: "development" },
    { VERCEL_TARGET_ENV: "staging" },
    { KISMET_DATA_MODE: "test" },
    { KISMET_FATE_APPROVAL: "{" },
    { KISMET_FATE_APPROVAL: undefined },
    ...[
      { operatorApproved: false },
      { origin: "https://other.example" },
      { rentals: [] },
      { version: "draft-2" },
      { payments: true },
      { providerAlias: "https://elsewhere.example" },
      { rentals: [item, item] },
      { rentals: [{ ...item, extra: true }] },
      { rentals: [{ ...item, alias: "../unsafe" }] },
    ].map((change) => ({
      KISMET_FATE_APPROVAL: JSON.stringify({ ...grant, ...change }),
    })),
  ]) {
    const config = { ...env, ...override };
    for (const route of [catalog, path])
      assert.equal((await read(route, config, unexpected)).status, 404);
    assert.equal(await fateHints(host, unexpected, config), null);
  }
  assert.equal(await fateHints("other.example", unexpected, env), null);
  for (const route of [path + "?a=1", catalog + "?a=1", path + "/", "/other"])
    assert.equal((await read(route, env, unexpected)).status, 404);
  assert.equal(
    (
      await fateResponse(
        new Request(origin + path, { headers: { host: "other.example" } }),
        unexpected,
        env,
      )
    ).status,
    404,
  );
  assert.equal(reads, 0);
});
test("stage catalog, anonymous manifest, then matching hints with no crawler changes", async () => {
  const staged = { ...env, KISMET_FATE_STAGE: "catalog" };
  assert.equal((await read(path, staged)).status, 404);
  assert.equal(await fateHints(host, homes, staged), null);
  const node = {
    "@context": "https://schema.org",
    "@type": "Service",
    identifier: item.alias,
    serviceType: "rental",
    provider: { "@type": "Organization", identifier: grant.providerAlias },
  };
  assert.deepEqual(await (await read(catalog, staged)).json(), node);
  const enabled = { ...env, KISMET_FATE_STAGE: "manifest" };
  assert.equal(await fateHints(host, homes, enabled), null);
  for (const [route, mime] of [
    [catalog, "application/ld+json"],
    [path, "application/json"],
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const res = await read(route, enabled, homes, method);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("content-type").split(";")[0], mime);
      assert.match(res.headers.get("cache-control"), /no-store/);
      for (const name of ["location", "set-cookie", "www-authenticate"])
        assert.equal(res.headers.has(name), false);
      if (method === "HEAD") assert.equal(res.body, null);
      else
        assert.deepEqual(
          await res.json(),
          route === catalog
            ? node
            : { version: "draft-1", capabilities: { catalog } },
        );
    }
    assert.equal((await read(route, env, homes, "POST")).status, 405);
  }
  const hints = await fateHints(host, homes, env);
  assert.deepEqual(hints.link, {
    rel: "describedby",
    type: "application/json",
    title: "Fate merchant manifest",
    href: origin + path,
  });
  assert.equal(hints.robots, "# Fate-Manifest: " + origin + path);
  assert.ok(
    hints.llms.startsWith(
      "- [Fate merchant manifest](" + origin + path + "): ",
    ),
  );
  const rules = "User-agent: *\nDisallow: /account\n";
  assert.equal(withHint(rules), rules);
  assert.equal(
    withHint(rules, hints.robots),
    rules + "\n" + hints.robots + "\n",
  );
  const multiple = {
    ...env,
    KISMET_FATE_APPROVAL: JSON.stringify({
      ...grant,
      rentals: [
        item,
        { id: "internal-2", slug: "grove", alias: "approved-grove" },
      ],
    }),
  };
  assert.deepEqual(await (await read(catalog, multiple)).json(), {
    "@context": "https://schema.org",
    "@graph": [node, { ...node, identifier: "approved-grove" }],
  });
});
test("withdrawn, reassigned or missing listings suppress every signal", async () => {
  for (const source of [
    async () => [],
    async () => [{ id: "new", slug: item.slug }],
    async () => [{ ...item, id: item.alias }],
    async () => [item, { id: "another", slug: item.alias }],
  ]) {
    for (const route of [catalog, path])
      assert.equal((await read(route, env, source)).status, 404);
    assert.equal(await fateHints(host, source, env), null);
  }
  const down = async () => {
    throw Error("private outage");
  };
  assert.equal(await fateHints(host, down, env), null);
  const failed = await read(path, env, down);
  assert.equal(failed.status, 503);
  assert.equal(await failed.text(), "");
});
