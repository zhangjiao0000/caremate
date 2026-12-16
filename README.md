# Caremate Medical Device

The site uses the Next.js App Router, TypeScript and Tailwind CSS. Catalogue pages are pre-rendered. See [the Phase 1 review and validation results](https://github.com/zhangjiao0000/caremate/pull/3).

## Run locally

Use Node.js 22.x and the pinned pnpm 10.28.0. Run these commands from the repository root.

```sh
corepack enable
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost](http://localhost:3000). Commit only `pnpm-lock.yaml` when changing dependencies. Keep credentials outside the repository.

## Verify a change

Stop the development server first. A local Chrome installation is required for the browser suite.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm audit
pnpm build
pnpm start --hostname 127.0.0.1
```

Run `pnpm test:browser` from another terminal while the production server is running on port 3000. It exercises the catalogue, model selection, search, metadata, image decoding, links and file access. The tests support both closed and indexable builds. The read-only CI job uses a reserved example origin to exercise canonical URLs without publishing anything. The Mobile Lighthouse workflow runs the same four local routes on Ubuntu using Chrome and Lighthouse 13.8.0. On pull requests, it alternates the base and candidate builds over three rounds on the same runner. Compare the median for each metric. A manual dispatch measures the selected ref only.

## Content and assets

- The YAML source, generated JSON index, schema and import tooling remain under [caremate-product-database](caremate-product-database/README.md). The server reads the JSON through `lib/products.ts`. Verify source material and review regenerated data before committing catalogue changes.
- Keep the matching product imagery under `public/caremate-product-database`. Original certificates and the catalogue PDF live under `public/files`. Tests verify image and PDF SHA-256 values from the catalogue index.
- `pnpm dev` and `pnpm build` use Sharp to create local media variants in ignored `public/generated`. Run these scripts on a clean checkout. Calling the Next.js executable directly skips generation.
- Search data is built at `/search-index`. Its client loads it once on demand. The public data excludes editorial notes and provenance records.

## Vercel deployment

Keep Node 22.x, select Next.js, install with `pnpm install --frozen-lockfile` and build with `pnpm build`. Use the default Next.js output. Verify previews behind the existing Vercel authentication. No secrets or runtime database are required by the catalogue.

Search indexing is disabled by default. Only for an approved production release, set both variables in the **Production** environment and rebuild.

| Variable | Value |
| --- | --- |
| `SITE_URL` | Official HTTPS origin without a path, query string or credentials. Do not use a Vercel deployment URL. |
| `ALLOW_INDEXING` | Literal `true` after the domain has been approved. |

Vercel Preview and Development builds remain closed even with both values. Keep the Vercel system environment variables available. For any other staging host leave the opt-in unset. A closed build emits a noindex response header and meta tag, disallows crawling and publishes no sitemap entries. If no origin is configured, absolute canonical and social image URLs are omitted. Do not use staging URLs for these fields.

Before production release verify `/robots.txt`, `/sitemap.xml`, canonical URLs and social metadata against the approved origin. Retain deployment protection on previews. Roll back by redeploying a previously approved commit with the matching environment settings.
