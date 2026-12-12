export default {
  env: {
    NEXT_PUBLIC_KISMET_COLLECTION: process.env.KISMET_COLLECTION || "",
    NEXT_PUBLIC_CATALOG_MODE: process.env.KISMET_COLLECTION ? "connected" : "sample",
    NEXT_PUBLIC_ARTICLE_MODE: process.env.KISMET_COLLECTION ? "connected" : "sample",
  },
  async rewrites() {
    const discovery = process.env.KISMET_INSTALLATION_ENVIRONMENT === "TEST"
      ? []
      : [{source:"/.well-known/poppy.json", destination:"/api/kismet/marketplace-poppy"}];
    return [
      ...discovery,
      {source:"/stays/:slug/rates.md",destination:"/agent-text/:slug/rates"},
      {source:"/stays/:slug.md",destination:"/agent-text/:slug/property"},
      {source:"/api/kismet/auth/google/start", destination:"/api/guest?action=googleStart"},
      {source:"/api/kismet/auth/google/complete", destination:"/api/guest?action=googleComplete"},
      {source:"/api/kismet/auth/:action", destination:"/api/guest?action=:action"},
      {source:"/api/kismet/guest/saves/:slug", destination:"/api/guest?action=saves&slug=:slug"},
      {source:"/api/kismet/guest/:action", destination:"/api/guest?action=:action"}
    ];
  }
};
