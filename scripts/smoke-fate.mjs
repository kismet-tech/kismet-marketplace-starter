import assert from "node:assert/strict";
const base = process.argv[2];
for (const path of ["/catalog.jsonld", "/.well-known/fate.json"]) {
  for (const method of ["GET", "HEAD"]) {
    const res = await fetch(base + path, { method, redirect: "manual" });
    assert.equal(res.status, 404, method + " " + path);
    assert.equal(res.headers.get("set-cookie"), null);
    assert.match(res.headers.get("cache-control") || "", /no-store/);
  }
}
for (const path of ["/robots.txt", "/llms.txt", "/"]) {
  const response = await fetch(base + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(
    await response.text(),
    /Fate-Manifest:|\.well-known\/fate\.json/,
  );
}
