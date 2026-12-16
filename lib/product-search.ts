export type ProductSearchEntry = {
  id: string
  name: string
  category: string
  skus: string[]
  href: string
  image?: string
  keywords: string
}

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}

export function prepareSearch(entries: ProductSearchEntry[]) {
  return entries.map(entry => {
    const models = entry.skus.map(sku => normalize(sku).replace(/\s/g, ""))
    const name = normalize(entry.name)
    const searchable = normalize([entry.name, entry.category, ...entry.skus, entry.keywords, ...models].join(" "))
    return { entry, models, name, searchable }
  })
}

export function searchProducts(entries: ReturnType<typeof prepareSearch>, query: string) {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return []

  const tokens = normalizedQuery.split(/\s+/)
  const compactQuery = normalizedQuery.replace(/\s/g, "")

  return entries
    .map(({ entry, models, name, searchable }) => {
      const exactModel = models.findIndex((model) => model === compactQuery)
      const modelIndex = exactModel >= 0 ? exactModel : models.findIndex((model) => model === "cm" + compactQuery)
      const partialModel = models.some((model) => model.includes(compactQuery))
      const matches = partialModel || tokens.every((token) => searchable.includes(token))
      const score = modelIndex >= 0 ? 4 : partialModel ? 3 : name === normalizedQuery ? 2 : name.includes(normalizedQuery) ? 1 : 0
      const result = modelIndex >= 0 && models.length > 1
        ? { ...entry, href: `${entry.href}#model-${encodeURIComponent(entry.skus[modelIndex])}` }
        : entry
      return { entry: result, matches, score }
    })
    .filter((result) => result.matches)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.entry)
}
