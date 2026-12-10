# Marketplace for Next.js

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkismet-tech%2Fkismet-marketplace-starter) · [Kismet developer documentation](https://developers.kismet.travel/)

Clone this repository, run `npm ci` and `npm run dev`, then open http://localhost:3000. A fresh clone starts with example homes. Vercel creates a repository in your own Git account. Self-host with `npm run build` and `npm start`.

## Connect your collection

Copy .env.example to .env.local for local development. Set the same variables on the intended Vercel environment and redeploy. Catalog keys belong to the server. Configure guest sign-in, tracking permissions and any checkout capability for the exact deployment origin before enabling them. Use a preview deployment to check changes before assigning a custom domain.

## Agent storefront

The site serves /llms.txt, /robots.txt, /.well-known/poppy.json, /.well-known/oauth-protected-resource, /.well-known/mcp.json, /connectors/<brief> and /c/<collection>/mcp through the Kismet SDK. The optional expiring domain proof comes from the collection administrator. The SDK advertises the capabilities Kismet has verified for that hostname. Use the developer MCP in .mcp.json to build the integration and the guest server card to connect guest assistants.

[Agent discoverability](https://developers.kismet.travel/sdk/agent-discoverability/) · [Poppy discovery](https://developers.kismet.travel/sdk/poppy-collection-discovery/)
