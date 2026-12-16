"use client"

import Image from "next/image"
import { useEffect, useState, type ReactNode } from "react"
import type { ProductVariant } from "@/lib/products"

type ModelImage = {
  src: string
  alt: string
  role: string
  modelSkus?: string[]
}

type ProductModelsProps = {
  name: string
  category: string
  images: ModelImage[]
  variants: ProductVariant[]
  children: ReactNode
}

const imageLabels: Record<string, string> = {
  detail: "Product detail",
  packaging: "Packaging",
  instruction: "Instructions",
}

function modelHash(sku: string) {
  return `#model-${encodeURIComponent(sku)}`
}

export function ProductModels({ name, category, images, variants, children }: ProductModelsProps) {
  const [model, setModel] = useState(variants[0])
  const [preview, setPreview] = useState<ModelImage>()

  useEffect(() => {
    if (variants.length < 2) return

    function readModel() {
      const requested = variants.find((variant) => modelHash(variant.sku) === window.location.hash)
      setModel(requested ?? variants[0])
      setPreview(undefined)
    }
    readModel()
    window.addEventListener("hashchange", readModel)
    window.addEventListener("popstate", readModel)
    return () => {
      window.removeEventListener("hashchange", readModel)
      window.removeEventListener("popstate", readModel)
    }
  }, [variants])

  function chooseModel(next: ProductVariant) {
    setModel(next)
    setPreview(undefined)
    window.history.replaceState(window.history.state, "", modelHash(next.sku))
  }

  // Never attribute another model's photograph to the selected SKU.
  const matching = images.filter((image) => image.modelSkus?.includes(model?.sku))
  const shared = images.filter((image) => !image.modelSkus?.length)
  const gallery = [...matching, ...shared]
  const primary = preview ?? matching.find((image) => image.role === "hero") ??
    matching[0] ?? shared.find((image) => image.role === "hero") ?? shared[0]
  const specifications = model?.specifications?.en ?? []

  return (
    <div className="mx-auto grid max-w-7xl px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:px-8">
      <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:pt-3">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">{category}</p>
        <h1 className="mt-3 text-3xl font-medium leading-tight wrap-break-word text-foreground md:text-4xl">{name}</h1>
        {variants.length > 1 ? (
          <fieldset className="mt-6 min-w-0">
            <legend className="mb-3 text-sm font-semibold text-foreground">Select a model</legend>
            <div className="flex flex-wrap gap-2">
              {variants.map((variant) => (
                <label key={variant.sku} className="relative max-w-full">
                  <input
                    className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    type="radio"
                    name="model"
                    value={variant.sku}
                    checked={model.sku === variant.sku}
                    onChange={() => chooseModel(variant)}
                  />
                  <span className="flex min-h-11 flex-col justify-center border border-border bg-muted/30 px-3 py-2 text-sm font-medium text-foreground transition-colors peer-hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2">
                    {variant.sku}
                    {variant.label?.en && <span className="text-xs font-normal">{variant.label.en}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : model ? (
          <p className="mt-5 text-sm font-medium text-foreground">
            {model.sku}{model.label?.en && ` · ${model.label.en}`}
          </p>
        ) : null}

      </div>

      <div className="mt-6 min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0">
        {!primary && <p className="p-6">No image available for {model?.sku ?? name}.</p>}
        {primary && (
          <figure className="border border-border bg-muted/30">
            <div className="relative aspect-square">
              <Image
                src={primary.src}
                alt={primary.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain p-8 md:p-12"
              />
            </div>
          </figure>
        )}

        {gallery.length > 1 && (
          <div className="mt-4 grid grid-cols-3 gap-3">
            {gallery.map((image, index) => (
              <button
                key={image.src}
                type="button"
                aria-label={image.alt}
                aria-pressed={image === primary}
                onClick={() => setPreview(image)}
                className="cursor-pointer border border-border bg-muted/30 text-left hover:border-primary focus-visible:ring-2 focus-visible:ring-primary aria-pressed:border-primary"
              >
                <span className="relative block aspect-square">
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 17vw, 30vw"
                    className="object-contain p-2 md:p-4"
                  />
                </span>
                <span className="block border-t border-border px-2 py-2 text-xs text-muted-foreground">
                  {imageLabels[image.role] || `View ${index + 1}`}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        <div aria-live="polite" aria-atomic="true">
          {specifications.length > 0 && (
            <div className="mt-5 border-l-2 border-primary bg-muted/30 p-4">
              <h2 className="text-sm font-semibold text-foreground">{model.sku} specifications</h2>
              <ul className="mt-2 list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-primary">
                {specifications.map((specification) => (
                  <li key={specification}>{specification}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
