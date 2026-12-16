import { execFileSync } from "node:child_process"
import { readFileSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const output = mkdtempSync(join(tmpdir(), "caremate-lh-"))
const paths = [
  "/",
  "/products/blood-pressure-monitoring",
  "/products/blood-pressure-monitoring/aneroid-sphygmomanometers/cm-1222",
  "/contact",
]
for (const [index, path] of paths.entries()) {
  const file = join(output, index + ".json")
  execFileSync("lighthouse", [
    "http://127.0.0.1:3000" + path, "--quiet", "--output=json", "--output-path=" + file,
    "--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage",
    "--only-categories=performance,accessibility,best-practices,seo",
  ], { stdio: "inherit" })
  const report = JSON.parse(readFileSync(file, "utf8"))
  if (report.runtimeError || report.audits["http-status-code"].score !== 1) {
    throw new Error(report.runtimeError?.message ?? "Failed to load " + path)
  }
  const metrics = {}
  for (const [key, category] of Object.entries(report.categories)) metrics[key] = category.score
  for (const key of ["largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time", "total-byte-weight"]) {
    metrics[key] = report.audits[key].numericValue
  }
  console.log("RESULT", path, JSON.stringify(metrics))
  for (const audit of Object.values(report.audits)) {
    if (audit.score !== null && audit.score < 0.95) {
      console.log(audit.id, audit.displayValue ?? "", audit.details?.items?.slice(0, 5).map(item => item.node?.selector ?? item.url).filter(Boolean))
    }
  }
}
