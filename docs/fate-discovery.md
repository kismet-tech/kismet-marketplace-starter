# Fate discovery for published rentals

Disabled by default. The operator must approve the canonical HTTPS origin, the
exact draft-1 manifest, the rental scope and every public alias. Record approval
outside the repository. Publishing a catalog gives no authority to list the site
in a directory, book a home, take payment or change crawler policy.

Use the connected production installation with its LIVE credential, published
view, exact NEXT_PUBLIC_SITE_URL and explicit KISMET_COLLECTION. Keep both
settings below in server-only production configuration. Do not copy them to
previews. Leave them absent for samples and private sites.

* KISMET_FATE_APPROVAL is a JSON object with exactly these fields. Set
  `operatorApproved` to true only with written approval, `version` to
  `draft-1`, `origin` and `collection` to the exact installation values,
  `providerAlias` to the approved public organization alias, and `rentals`
  to a nonempty array. Each rental has exactly `id`, `slug` and `alias`.
  ID and slug identify a currently published home and stay private in this
  projection. Use separate stable public aliases, never raw identifiers.
  Aliases use ASCII letters, digits, hyphens and underscores, start with a
  letter or digit and contain at most 128 characters.
* KISMET_FATE_STAGE controls the rollout. Deploy each step separately.

1. Set `catalog`. Verify anonymous GET and HEAD at `/catalog.jsonld`.
   Expect 200, application/ld+json, no cookies and no redirects. Review the
   exact rental Service identifiers and provider aliases. A single Service or
   an @graph of Services is allowed. No dates, prices, offers or personal data.
2. Set `manifest` only after verifying that catalog. Verify anonymous GET and
   HEAD at `/.well-known/fate.json` return 200, application/json, no redirects,
   cookies or challenges, and an empty HEAD body. GET must return exactly
   `{"version":"draft-1","capabilities":{"catalog":"/catalog.jsonld"}}`.
3. Set `advertise` only after both routes pass. Check the matching absolute URL
   once in the robots.txt Fate-Manifest comment, descriptive llms.txt entry and
   server-rendered homepage head link (describedby, application/json). Compare
   all other crawler directives with the prior release.

Remove the stage and approval on withdrawal, redeploy, purge cached copies and
verify 404 for both files and no hints. Any missing selected rental suppresses
the whole projection. An inventory outage returns 503 and suppresses hints.
The local server bridge mirrors SDK #843 until the pinned SDK supports the
contract. When migrating, construct and render with one SDK instance.
