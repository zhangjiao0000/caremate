import type { Metadata } from "next"
import { site } from "./site.mjs"

export function absolute(path: string) {
  return site.origin ? new URL(path, site.origin).href : undefined
}

export function pageMeta(path: string, title: string, description: string, image = "/images/home-hero.webp"): Metadata {
  const url = absolute(path)
  const src = absolute(image)
  const images = src ? [src] : undefined
  return {
    title, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: "website", siteName: "Caremate Medical Device", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}
