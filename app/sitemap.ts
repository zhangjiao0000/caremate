import type { MetadataRoute } from "next"
import { site } from "@/lib/site.mjs"
import { products, productCategories, getProductPath, getSubcategories, getSubcategoryPath } from "@/lib/products"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return []
  const paths = [
    "/", "/about", "/contact", "/solutions", "/products",
    ...productCategories.flatMap(({ id }) => [
      "/products/" + id,
      ...getSubcategories(id).map(group => getSubcategoryPath(id, group.id)),
    ]),
    ...products.map(getProductPath),
  ]
  return paths.map(path => ({ url: site.origin + path }))
}
