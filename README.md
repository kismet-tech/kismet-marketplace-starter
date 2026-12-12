# Marketplace for Next.js

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkismet-tech%2Fkismet-marketplace-starter) · [Kismet developer documentation](https://developers.kismet.travel/)

Clone this repository, run `npm ci` and `npm run dev`, then open http://localhost:3000. A fresh clone starts with example homes. Vercel creates a repository in your own Git account. Self-host with `npm run build` and `npm start`.

## Connect your collection

Copy .env.example to .env.local for local development. Set the same variables on the intended Vercel environment and redeploy. Catalog keys belong to the server. Configure guest sign-in, tracking permissions and any checkout capability for the exact deployment origin before enabling them. Use a preview deployment to check changes before assigning a custom domain.

## Agent storefront

The site serves /llms.txt, /robots.txt, /.well-known/poppy.json, /.well-known/oauth-protected-resource, /.well-known/mcp.json, /connectors/<brief> and /c/<collection>/mcp through the Kismet SDK. The optional expiring domain proof comes from the collection administrator. The SDK advertises the capabilities Kismet has verified for that hostname. Use the developer MCP in .mcp.json to build the integration and the guest server card to connect guest assistants.

[Agent discoverability](https://developers.kismet.travel/sdk/agent-discoverability/) · [Poppy discovery](https://developers.kismet.travel/sdk/poppy-collection-discovery/)

## Add Poppy website discovery on TEST

[Deploy a TEST site with Poppy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkismet-tech%2Fkismet-marketplace-starter&env=KISMET_INSTALLATION_ENVIRONMENT%2CKISMET_COLLECTION%2CKISMET_SERVER_KEY%2CNEXT_PUBLIC_SITE_URL&envDefaults=%7B%22KISMET_INSTALLATION_ENVIRONMENT%22%3A%22TEST%22%7D&envLink=https%3A%2F%2Fdevelopers.kismet.travel%2Fsdk%2Finstall-poppy%2F). Set the collection slug, its server-only TEST catalog key, and the deployed site's exact HTTPS origin in the form. Vercel pre-fills the Kismet installation environment as `TEST`. The normal `npm run build` installs website discovery with the pinned SDK. Visit `/.well-known/poppy.json` on the configured host to verify the result.

If an existing project already has a custom route or file at that path, review its ownership before running the installer. The installer preserves the file and stops. [Poppy website discovery quickstart](https://developers.kismet.travel/sdk/install-poppy/)

## Validate a deployment

Run `npm run typecheck` and `npm run build` in the clone. After deploying, run `npm run check:site -- https://your-preview-host --env preview`. Open an actual listing from search, verify the home and dates, and check its public discovery links.

Coding agents can use the bundled Kismet developer skills in `.agents/skills` for catalog and semantic search, guest accounts, sandbox booking, fixtures, tracking and validation. The [Kismet Themes app](https://kismet-themes-app.vercel.app) distributes the separate theme-switching plugin. When changing a customized site, work on a preview branch and review the proposed edits before promotion.
