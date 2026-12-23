# Marketplace for Next.js

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkismet-tech%2Fkismet-marketplace-starter) · [Kismet developer documentation](https://developers.kismet.travel/)

Clone this repository, run `npm ci` and `npm run dev`, then open http://localhost:3000. A fresh clone starts with example homes. Vercel creates a repository in your own Git account. Self-host with `npm run build` and `npm start`.

## Connect your collection

Copy .env.example to .env.local for local development. Set the same variables on the intended Vercel environment and redeploy. Catalog keys belong to the server. Configure guest sign-in, tracking permissions and any checkout capability for the exact deployment origin before enabling them. Use a preview deployment to check changes before assigning a custom domain.

## Test a booking flow

Try a [property search](https://developers.kismet.travel/api/reference/search-bookable-products/)
for a coastal cabin for four. [Check availability](https://developers.kismet.travel/api/reference/get-collection-availability/)
for the selected dates. Open a result and confirm that the property page
keeps the dates and guest count. An unknown result needs another check before
you can promise the home is available.

With a [TEST installation](https://developers.kismet.travel/guides/developer-access/)
and authorized inventory, ask your [coding agent](https://developers.kismet.travel/mcp/)
to rehearse a [sandbox booking request](https://developers.kismet.travel/api/reference/create-vacation-rental-booking-request/)
using synthetic guest details. Verify the receipt. This makes no reservation
and takes no payment. For real stays, [configure checkout](https://developers.kismet.travel/guides/checkout-integration/)
for your site.

## Agent storefront

The site serves /llms.txt, /robots.txt, /.well-known/poppy.json, /.well-known/oauth-protected-resource, /.well-known/mcp.json, /connectors/<brief> and /c/<collection>/mcp through the Kismet SDK. The optional expiring domain proof comes from the collection administrator. The SDK advertises the capabilities Kismet has verified for that hostname. Use the developer MCP in .mcp.json to build the integration and the guest server card to connect guest assistants.

[Agent discoverability](https://developers.kismet.travel/sdk/agent-discoverability/) · [Poppy discovery](https://developers.kismet.travel/sdk/poppy-discovery/)

## Validate a deployment

Run `npm run typecheck` and `npm run build` in the clone. After deploying, run `npm run check:site -- https://your-preview-host --env preview`. Open an actual listing from search, verify the home and dates, and check its public discovery links.

Coding agents can use the bundled Kismet developer skills in `.agents/skills` for catalog and semantic search, guest accounts, sandbox booking, fixtures, tracking and validation. The [Kismet Themes app](https://kismet-themes-app.vercel.app) distributes the separate theme-switching plugin. When changing a customized site, work on a preview branch and review the proposed edits before promotion.

## Optional public catalog

[Configure Fate discovery](docs/fate-discovery.md) only for an approved production site. It is disabled by default.
