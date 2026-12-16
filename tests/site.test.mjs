import assert from "node:assert/strict"
import test from "node:test"
import { siteSettings } from "../lib/site.mjs"

const env = { NODE_ENV: "production", SITE_URL: "https://caremate.example", ALLOW_INDEXING: "true" }

test("indexing requires an explicit production origin and opt-in", () => {
  assert.equal(siteSettings(env).indexable, true)
  assert.equal(siteSettings({ ...env, VERCEL_ENV: "production" }).indexable, true)
  for (const settings of [{ SITE_URL: undefined }, { ALLOW_INDEXING: undefined },
    { VERCEL_ENV: "preview" }, { VERCEL_ENV: "development" }, { VERCEL: "1" }, { NODE_ENV: "development" }]) {
    assert.equal(siteSettings({ ...env, ...settings }).indexable, false)
  }
  for (const SITE_URL of ["https://example.vercel.app", "http://example.com", "https://example.org/test"]) {
    assert.throws(() => siteSettings({ ...env, SITE_URL }))
  }
})
