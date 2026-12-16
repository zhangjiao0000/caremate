export function siteSettings(env) {
  const url = env.SITE_URL ? new URL(env.SITE_URL) : null
  if (url && (url.protocol !== "https:" || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash || url.hostname.endsWith(".vercel.app"))) {
    throw new Error("SITE_URL must be the HTTPS origin of the official site")
  }
  const production = env.VERCEL_ENV === "production" ||
    (!env.VERCEL_ENV && !env.VERCEL && env.NODE_ENV === "production")
  return {
    origin: url?.origin,
    indexable: Boolean(url && production && env.ALLOW_INDEXING === "true"),
  }
}

export const site = siteSettings(process.env)
