# anonymize-site

The Anonymize marketing site: a small Next.js landing page built as a static
export.

Split out of the engine repo's `marketing/` folder on 2026-11-20, with its git
history. See
[decision 0010](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/decisions/0010-marketing-site-own-repo.md)
for why.

## Develop

```bash
npm ci
npm run dev     # local dev server
npm run build   # static export to out/
```

## Rules

- **Claims.** The site makes no claim the engine can't back: no unsupported
  formats, no unconditional redaction or OCR guarantees, and no paid-product
  claims before launch. CI enforces this with
  [`.github/scripts/assert-product-claims.sh`](.github/scripts/assert-product-claims.sh).
  The reasoning is in
  [`anonymize-docs/writing/product-claims.md`](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/writing/product-claims.md).
- **Brand assets.** `public/` holds copies of the SVG lockups. The canonical files
  are in
  [`anonymize-docs/brand/exports/`](https://github.com/jamesconsultingllc/anonymize-docs/tree/develop/brand/exports).
  When those change, update the copies here.
- **Repo boundaries.** See
  [`anonymize-docs/repos.md`](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/repos.md).

See [`AGENTS.md`](AGENTS.md) for the stack and conventions.
