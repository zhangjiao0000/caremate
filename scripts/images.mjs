import sharp from "sharp"
import { mkdir } from "node:fs/promises"

await mkdir("public/generated", { recursive: true })

// Supplement the original company photography. Never process certificates or SKU images.
for (const name of ["about-company", "team", "quality-control", "hospital-solution",
  "clinic-solution", "home-care-solution", "emergency-solution"]) {
  for (const width of [640, 800, 1280]) {
    await sharp("public/images/" + name + ".jpg")
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile("public/generated/" + name + "-" + width + ".webp")
  }
}
await sharp("public/logo/caremate-logo.png")
  .resize({ width: 660 })
  .webp({ lossless: true })
  .toFile("public/generated/logo.webp")

// Preserve all pixels in the frame and the original dimensions of the hero artwork.
for (const name of ["home-hero-mobile", "home-hero-tablet", "home-hero"]) {
  await sharp("public/images/" + name + ".webp")
    .avif({ quality: 85, chromaSubsampling: "4:4:4" })
    .toFile("public/generated/" + name + ".avif")
}

// Full-sized home page photography, with the existing JPEGs as fallbacks.
for (const name of ["blood-pressure-monitor", "stethoscope"]) {
  await sharp("public/images/" + name + ".jpg")
    .avif({ quality: 90, chromaSubsampling: "4:4:4" })
    .toFile("public/generated/" + name + ".avif")
}
