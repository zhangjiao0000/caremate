import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { chromium } from "playwright-core"
import data from "../caremate-product-database/database/generated/products-index.json" with { type: "json" }

const base = "http://127.0.0.1:3000"
const pages = new Map(["/", "/products", "/about", "/solutions", "/contact"].map(path => [path, null]))
for (const category of data.categories) pages.set("/products/" + category.id, null)
for (const product of data.products) {
  const group = "/products/" + product.category + "/" + product.subcategory
  pages.set(group, null)
  pages.set(group + "/" + product.slug, product)
}

const browser = await chromium.launch({ channel: "chrome" })
const issues = new Set()
const links = new Set()
const ids = new Set()
const titles = new Set()
const descriptions = new Set()
let indexLoads = 0
let checkedModels = 0

async function checkModel(page, product, variant) {
  const sku = variant.sku
  if (product.variants.length > 1) {
    const radio = page.locator('input[type="radio"][value="' + sku + '"]')
    await radio.check()
    assert.ok(await radio.isChecked())
  }
  const specs = await page.locator('main [aria-live] li').allTextContents()
  assert.deepEqual(specs, variant.specifications?.en ?? [], sku)
  const matching = product.images.filter(i => i.modelSkus?.includes(sku))
  const shared = product.images.filter(i => !i.modelSkus?.length)
  const best = items => items.find(i => i.role === "hero") ?? items[0]
  const expected = best(matching) ?? best(shared)
  const img = page.locator("main figure img")
  if (expected) {
    await img.evaluate(i => i.decode())
    assert.equal((await img.getAttribute("src")).split("?")[0],
      "/caremate-product-database/" + data.metadata.assetBase + expected.file, sku)
    for (const src of await page.locator("main button img").evaluateAll(images => images.map(i => i.src))) {
      assert.ok([...matching, ...shared].some(i => new URL(src).pathname.endsWith("/" + i.file)), sku)
    }
  } else {
    assert.equal(await img.count(), 0)
    assert.ok(await page.getByText("No image available for " + sku + ".").isVisible())
  }
  checkedModels++
}

try {
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  page.on("pageerror", e => issues.add(e.message))
  page.on("console", msg => { if (msg.type() === "error") issues.add(msg.text()) })
  page.on("request", req => { if (req.url() === base + "/search-index") indexLoads++ })
  page.on("response", res => { if (res.status() >= 400) issues.add(res.status() + " " + res.url()) })
  const sitemap = await (await fetch(base + "/sitemap.xml")).text()
  const robots = await (await fetch(base + "/robots.txt")).text()
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]))
  const origin = urls[0]?.origin
  if (process.env.EXPECTED_ORIGIN) assert.equal(origin, process.env.EXPECTED_ORIGIN)
  if (origin) {
    assert.deepEqual(new Set(urls.map(url => url.pathname)), new Set(pages.keys()))
    assert.ok(robots.includes(origin + "/sitemap.xml"))
  } else assert.ok(robots.includes("Disallow: /"))

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const [path, product] of pages) {
      const response = await page.goto(base + path)
      assert.equal(response.status(), 200, path)
      if (!origin) assert.match(response.headers()["x-robots-tag"], /noindex/)
      assert.equal(await page.locator("h1").count(), 1, path)
      assert.equal(await page.locator("form, img:not([alt])").count(), 0, path)
      await page.evaluate(() => Promise.all([...document.images].map(img => {
        img.loading = "eager"
        return img.decode()
      })))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path + " overflow")
      if (width === 390) {
        const title = await page.title()
        const description = await page.locator('meta[name="description"]').getAttribute("content")
        assert.ok(title && !titles.has(title), title)
        assert.ok(description && !descriptions.has(description), path)
        titles.add(title)
        descriptions.add(description)
        assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), title)
        assert.equal(await page.locator('meta[name="twitter:title"]').getAttribute("content"), title)
        if (origin) assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), origin + path)
        const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes =>
          nodes.map(node => JSON.parse(node.textContent)["@type"]))
        if (path === "/") assert.ok(schemas.includes("Organization"))
        if (product) assert.ok(schemas.includes("Product") && schemas.includes("BreadcrumbList"))
        if (path === "/" || path === "/about") assert.equal(await page.locator("#certifications img").count(), 8)
        for (const id of await page.locator("[id]").evaluateAll(nodes => nodes.map(node => node.id))) ids.add(path + "#" + id)
        for (const url of await page.locator("a[href]").evaluateAll(nodes => nodes.map(node => node.href))) links.add(url)
      }
      if (product) for (const variant of product.variants) await checkModel(page, product, variant)
    }
    console.log("Pages", width, pages.size, "model checks so far", checkedModels)
  }
  assert.equal(indexLoads, 0)
  await page.goto(base)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "Open menu" }).click()
  assert.ok(await page.getByRole("button", { name: "Close menu" }).isVisible())
  for (const href of await page.locator("header a[href]").evaluateAll(nodes => nodes.map(node => node.href))) {
    links.add(href)
  }
  await page.getByRole("button", { name: "Search products" }).click()
  const input = page.getByPlaceholder(/Try CM-1222/)
  await input.fill("CM3423")
  await page.getByRole("option").first().click()
  await page.waitForURL("**#model-CM-3423")
  await page.locator('input[value="CM-3423"]:checked').waitFor({ state: "attached" })
  await page.getByRole("button", { name: "Search products" }).click()
  await input.fill("stethoscope")
  await page.getByRole("option").first().waitFor()
  assert.equal(indexLoads, 1)
  await page.keyboard.press("Escape")

  const files = readdirSync("public/files", { recursive: true, withFileTypes: true })
  for (const f of files.filter(f => f.isFile())) {
    links.add(new URL(f.parentPath.replaceAll("\\", "/").slice(6) + "/" + f.name, base).href)
  }
  for (const href of links) {
    const url = new URL(href)
    if (url.origin !== base) {
      assert.ok(["https:", "mailto:", "tel:"].includes(url.protocol), url.protocol)
      continue
    }
    if (url.hash) assert.ok(ids.has(url.pathname + url.hash), href)
    if (!pages.has(url.pathname)) {
      const res = await fetch(url)
      assert.equal(res.status, 200, href)
      const file = Buffer.from(await res.arrayBuffer())
      assert.ok(file.length > 0, href)
      if (url.pathname.endsWith(".pdf")) assert.equal(file.subarray(0, 4).toString(), "%PDF")
    }
  }
  assert.equal((await fetch(base + "/products/invalid-category")).status, 404)
  assert.deepEqual([...issues], [])
  console.log("Passed", links.size, "URLs including files, search, 404, metadata and console checks")
} finally {
  await browser.close()
}
