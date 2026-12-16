import Image from "next/image"

export function CompanyPhoto({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  const base = src.replace("/images/", "/generated/").replace(/\.jpg$/, "")
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={base + "-640.webp 640w, " + base + "-800.webp 800w, " + base + "-1280.webp 1280w"}
        sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
      />
      <Image src={src} alt={alt} fill loading={eager ? "eager" : "lazy"} className="object-cover" />
    </picture>
  )
}
