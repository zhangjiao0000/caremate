import assert from "node:assert/strict"
import test from "node:test"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import data from "../caremate-product-database/database/generated/products-index.json" with { type: "json" }

function hash(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex")
}

test("catalogue PDF and product images match their original SHA-256 digests", () => {
  const source = data.metadata.sources[0]
  assert.equal(hash("public/files/" + source.sourceDocument), source.webPdfSha256)
  assert.equal(data.products.length, data.metadata.productRecordCount)
  assert.equal(data.products.flatMap(p => p.variants).length, data.metadata.skuCount)
  for (const product of data.products) {
    assert.ok(data.categories.some(c => c.id === product.category))
    assert.ok(product.images.length > 0)
    for (const image of product.images) {
      assert.equal(hash("public/caremate-product-database/" + data.metadata.assetBase + image.file), image.contentHash)
      for (const sku of image.modelSkus ?? []) {
        assert.ok(product.variants.some(v => v.sku === sku), product.id + " missing " + sku)
      }
    }
  }
})
