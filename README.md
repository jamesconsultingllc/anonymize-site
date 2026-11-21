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

## Cloudflare Workers delivery

There is **one Worker, `anonymize`**. [Wrangler](wrangler.json) serves `out/`
as static assets. [CI](.github/workflows/site-policy.yml) checks product claims
and dependencies, builds the site once, then tests `/`, `/privacy`, JS, CSS and
the 404 response against that export in a local Worker.

**Publishing is locked off in the workflow.** Merging this setup runs checks
only, even if a repository variable or credentials have already been configured.

| Event | Result after activation and successful checks |
| --- | --- |
| PR into `develop` or `main` (including forks) | Downloadable `tested-site-*` artifact for local preview. No Cloudflare credentials or hosted publish. |
| Protected `develop` push | `wrangler preview --name develop` creates or updates the **named Worker Preview** at `https://develop.anonymizedesktop.com` after first success. No production traffic moves. |
| Protected `main` push | Upload a production **version**, smoke-test its immutable Version URL, then deploy that exact version to 100% and check `https://anonymizedesktop.com`. |

The shared `develop` Preview has its own configuration; it is **not** a second
Worker or a production Version URL. CI tests the unique deployment URL Wrangler
returns, not the moving `develop` alias. Version URLs on `main` use the production
version's resources. Neither path runs a site build with the deployment token.
Immediately before each upload and production promotion, CI reads the current
branch head from GitHub. An old re-run or failed lookup cannot publish.
The apex and Preview custom domain are dashboard-managed. CI does not configure
DNS, routes or redirects. With `workers.dev` previews enabled, the shared Preview
also has the alias `https://develop-anonymize.james-consulting-llc.workers.dev`.

### Enable publishing (operator)

1. In the correct Cloudflare account, confirm the `anonymize` Worker exists. If
   missing, have an operator create it once. Enable its `workers.dev` Version
   URLs for the pre-promotion check; the runner must be able to read smoke-test
   URLs without credentials.
   The [Preview configuration](https://developers.cloudflare.com/workers/previews/get-started/)
   is already in this repo. Preview content is public by default.
2. Create an account-owned [**Workers → Editor** token](https://developers.cloudflare.com/workers/authorization/)
   scoped to `anonymize`. Editor updates an existing Worker; CI does not need
   Worker creation/deletion, DNS, zone permissions, or a Pages token.
3. In GitHub **Settings → Secrets and variables → Actions**, use **secret**
   `CLOUDFLARE_API_TOKEN` and **variable** `CLOUDFLARE_ACCOUNT_ID`. A repository
   secret is only appropriate if *all* same-repo workflow authors are trusted.
   Otherwise store the secret only in the protected `preview` and `production`
   GitHub environments under that same name, not at repository scope. Never
   put it in `NEXT_PUBLIC_*`, `public/`, or the Worker itself.
4. Protect `develop` and, when introduced, `main`. Require review of workflow,
   Wrangler and publishing-tool changes. Restrict the `preview` environment to
   `develop` and `production` to `main`. Apply the same review bar to both:
   a Worker Editor token available on `develop` can also change production. Leave
   fork secrets disabled and avoid a second deploy trigger in Workers Builds.
5. After resolving the [site dependency gate (#3)](https://github.com/jamesconsultingllc/anonymize-site/issues/3)
   and confirming the checks are green, remove the literal `false &&` lock from
   the `publish` job in a separately authorized, reviewed activation PR. Keep
   `WORKERS_DEPLOY_ENABLED` unset until ready: only the combination of that
   change and setting the repository variable to `true` permits a future push
   to publish. Unset the variable to pause releases.
   This workflow does not create `main` or publish from manual dispatches or tags.

**Local check (no Cloudflare credentials):** use Node 24, Python 3 and the locked
CLI. From a fresh build, run the following; stop the local server with Ctrl+C.
To view a CI artifact instead, unpack it into an empty `out/`, skip `prepare`
and pass the source workflow's commit SHA to the smoke test (for a PR it is the
tested merge commit, not necessarily your local HEAD).

```bash
npm ci && npm run build
npm ci --prefix .github/workers --ignore-scripts
python3 .github/workers/assets.py prepare out "$(git rev-parse HEAD)"
.github/workers/node_modules/.bin/wrangler dev --local --config wrangler.json
# In a second terminal:
python3 .github/workers/smoke.py http://127.0.0.1:8787 out "$(git rev-parse HEAD)"
```

**Recovery:** a failed smoke test never triggers an automatic rollback. Before
a production promotion it leaves traffic untouched. After a promotion, inspect
`wrangler deployments list --config wrangler.json`; confirm the failing version
is still current and the known-good version belongs to `anonymize`, then (with
operator authorization) use `wrangler rollback <known-good-version-id> --config wrangler.json`.
A timeout alone is not evidence to roll back.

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
