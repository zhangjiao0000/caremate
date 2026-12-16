import type { MetadataRoute } from "next"
import { site } from "@/lib/site.mjs"

export default function robots(): MetadataRoute.Robots {
  return site.indexable ? {
    rules: { userAgent: "*", allow: "/" },
    sitemap: site.origin + "/sitemap.xml",
  } : { rules: { userAgent: "*", disallow: "/" } }
}
