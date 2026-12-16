import sharp from "sharp"
import { mkdir } from "node:fs/promises"

await mkdir("public/generated", { recursive: true })

// Supplement the original company photography. Never process certificates or SKU images.
for (const name of ["about-company", "team", "quality-control", "hospital-solution",
  "clinic-solution", "home-care-solution", "emergency-solution"]) {
  for (const width of [640, 1280]) {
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
