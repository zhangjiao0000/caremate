import { pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import { absolute } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check, Download } from "lucide-react"
import { notFound } from "next/navigation"
import { catalogueUrl } from "@/lib/catalogue"

import { ProductBreadcrumbs } from "@/components/products/product-breadcrumbs"
import { ProductCard } from "@/components/products/product-card"
import { ProductModels } from "@/components/products/product-models"
import {
  getCategory,
  getProduct,
  getProductImageSrc,
  getProductPath,
  getHeroImage,
  getRelatedProducts,
  getSubcategory,
  products,
} from "@/lib/products"

type ProductPageProps = {
  params: Promise<{ category: string; subcategory: string; slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return products.map((product) => ({
    category: product.category,
    subcategory: product.subcategory,
    slug: product.slug,
  }))
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { category, subcategory, slug } = await params
  const product = getProduct(category, subcategory, slug)

  if (!product) {
    return { title: "Product Not Found | Caremate Medical Device" }
  }

  const description =
    product.description.en ||
    product.features.en?.slice(0, 2).join(" ") ||
    `View models and product information for ${product.name.en} from Caremate Medical Device.`

  const model = product.variants[0]?.sku
  return pageMeta(
    getProductPath(product),
    [product.name.en, model, "Caremate"].filter(Boolean).join(" | "),
    model ? model + " — " + description : description,
    getProductImageSrc(getHeroImage(product)),
  )
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { category: categoryId, subcategory: subcategoryId, slug } = await params
  const product = getProduct(categoryId, subcategoryId, slug)
  const category = getCategory(categoryId)
  const subcategory = getSubcategory(categoryId, subcategoryId)

  if (!product || !category || !subcategory) notFound()

  const images = product.images.map((image) => ({
    src: getProductImageSrc(image),
    alt: image.alt.en || product.name.en || "Caremate product",
    role: image.role,
    modelSkus: image.modelSkus,
  }))
  const features = product.features.en ?? []
  const description = product.description.en
  const relatedProducts = getRelatedProducts(product)

  return (
    <div className="min-h-screen">
      <JsonLd data={{
        "@type": "Product",
        name: product.name.en,
        url: absolute(getProductPath(product)),
        description: description || features.join(" ") || undefined,
        image: absolute(getProductImageSrc(getHeroImage(product))),
        sku: product.variants.length === 1 ? product.variants[0].sku : undefined,
      }} />
      <ProductBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: category.name.en || category.id, href: `/products/${category.id}` },
          {
            label: subcategory.name,
            href: `/products/${category.id}/${subcategory.id}`,
          },
          { label: product.name.en || product.id },
        ]}
      />

      <section className="bg-background py-10 md:py-16">
        <ProductModels
          key={product.id}
          name={product.name.en || product.id}
          category={`${category.name.en} · ${subcategory.name}`}
          images={images}
          variants={product.variants}
        >
          {description && (
            <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
              {description}
            </p>
          )}

          {features.length > 0 && (
            <div className="mt-8 border-t border-border pt-7">
              <h2 className="text-sm font-semibold text-foreground">Product features</h2>
              <ul className="mt-4 space-y-3">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-9 flex flex-col gap-3 border-t border-border pt-7 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-primary px-7 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Request information <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={catalogueUrl}
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-border bg-background px-7 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Download className="h-4 w-4" /> View catalogue
            </Link>
          </div>
        </ProductModels>
      </section>

      {relatedProducts.length > 0 && (
        <section className="bg-background py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-primary">Related products</p>
                <h2 className="mt-2 text-2xl font-medium text-foreground md:text-3xl">
                  Related {category.name.en}
                </h2>
              </div>
              <Link
                href={`/products/${category.id}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                View category <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
