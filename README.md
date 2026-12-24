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
npm run test:manual # regression checks against that export
```

## Languages

The site supports English and Spanish on the same pages. On a visitor's first
visit, it follows the browser language when Spanish is preferred; otherwise it
uses English. The language selector overrides that choice and remembers the
selection in the browser.

## Cloudflare Workers delivery

There are two Workers: `anonymize` for production and `anonymize-dev` for
develop and feature previews. [Wrangler](wrangler.json) serves `out/` as static
assets; the release script explicitly targets `anonymize-dev` for develop
version deployments and every preview upload and cleanup.
[CI](.github/workflows/site-policy.yml) checks product claims and dependencies,
then tests the selected export in a local Worker using browser navigation
headers for HTML pages.

### Production switch

[production-mode](.github/workers/production-mode) must contain exactly `parked`
or `full`. A missing or invalid value stops the build. Only a push to `main`
uses the setting. All other builds, including PRs targeting `main`, build the
full Next.js site as a [development copy](#development-copies). To release,
change that one line to `full` and promote the reviewed change through `main`.
To park again, change it back to `parked`.

In parked mode the build does not run Next.js. It creates a fresh `out/` with
the [bilingual notice](parked/index.html) as both `index.html` and `404.html`,
a path-free `robots.txt`, a root rewrite and security headers. The logo is
embedded. The CSP permits only the hashed style and embedded images, not
scripts. All paths have `X-Robots-Tag: noindex`. The publish job checks every
filename and byte against the reviewed sources. Local and apex checks include
`/manual`, `/privacy`, `/es`, a chapter and a missing script.
`Cache-Control: no-store, no-transform` prevents caching and Cloudflare
JavaScript Detections injection. The parked check rejects added scripts.

The [parked configuration](wrangler.parked.json) disables production
`workers_dev` and `preview_urls`, including access to older versions. Before
staging a parked release, CI disables both with `wrangler triggers deploy`.
Version uploads and promotions alone do not apply these settings.
Neither configuration declares custom domains or routes. While parked, CI
requires a version ID without a Version URL, promotes that ID after checking
the branch tip again and verifies the apex.

The first `full` upload leaves alternate URLs disabled. If there is no Version
URL, CI verifies that the apex still serves the exact noindex notice before
promotion. Do not change the notice and switch modes in the same release.
Only after the full apex passes its checks does CI restore the alternate URLs
for subsequent releases. If restoring URLs fails after promotion, confirm the
full apex and current `main` revision before an authorized operator reapplies
`wrangler triggers deploy --config wrangler.json`.

### Development copies

Every full build that is not a production release is a `dev` artifact:
`develop`, PRs, feature Previews and local builds. On every path, including the
404, it sends:

```text
X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex
```

Its `robots.txt` lets Googlebot, Bingbot, DuckDuckBot and Applebot crawl only
to read that header, and tells all other bots to stay out. A production `full`
release has neither the header nor that `robots.txt`.

The plan job picks the artifact kind from the event and the production switch:
`parked` or `full` for a push to `main`, and `dev` for everything else. The
build and publish jobs both use that kind. In Actions, `assets.py` and
`smoke.py` stop if the kind does not match the event. The publish job checks
the exact `_headers` and `robots.txt` for that kind, so a dev artifact cannot
reach production and a production artifact cannot reach dev.

The smoke checks on the dev address and on local Workers require all five
directives on every path and the development `robots.txt`. On `workers.dev`
Version and Preview URLs, Cloudflare replaces our header with its own
`noindex`, so the check accepts that there. Production checks require no `X-Robots-Tag` on the apex
and allow only Cloudflare's `noindex` on the production Version URL. They also
check that `/robots.txt` is not the development file. The full site has no
`robots.txt` of its own, so the apex returns the 404 page there.

### Full export

The export policy permits only the manual's specific Next.js dynamic-segment
payload directories and filenames. One wildcard CSP contains the complete
trusted build's inline-script hashes, including every manual page and the 404.
No page-specific CSP rules overlap it. Header length remains capped at 2,000
characters and a build exceeding that limit fails closed. The local and hosted
smoke checks verify the manual routes and exactly one complete build CSP.

Publishing is gated by the repository Actions variable
`WORKERS_DEPLOY_ENABLED=true`. A lightweight event gate skips expensive checks
on feature pushes covered by an open same-repository PR targeting `develop` or
`main`; the PR validates its proposed merge once and publishes that same tested
artifact. Feature pushes without such a PR still validate and publish a branch
Preview. Retargeting a PR to `develop` or `main` triggers fresh merge validation
and an eligible Preview; title/body-only edits skip expensive checks without
displacing queued validation. Pushes to `develop` and `main` always validate
their actual commits and update the dev Worker or production, respectively.
Fork PRs, tags, manual
dispatches, and pushes to other repositories cannot publish.

This repository is public. Rulesets require a pull request for `develop`, `main`,
`release/*` and `hotfix/*`, and block force pushes and deletion of `develop` and
`main`. Every job runs on a fresh GitHub-hosted runner. Never use a self-hosted
runner here: a fork's pull request could run its own code on it.

Fork pull requests get no secrets and cannot publish. The `production`
environment deploys only from `main`, and `preview` only from `develop`. Keep
`CLOUDFLARE_API_TOKEN` scoped to Workers deployment on this account only. The
publish job runs no site build code: it uses a clean sparse checkout of the
trusted publishing tools and the tested artifact.

| Event | Result when `WORKERS_DEPLOY_ENABLED=true` and checks pass |
| --- | --- |
| Same-repository PR into `develop` or `main` | Validate the proposed merge and publish its exact `tested-site-*` artifact to the branch Preview. A PR whose head is `develop` or `main` uses an isolated `pr-<number>` Preview, never the shared dev deployment or production. |
| Fork PR into `develop` or `main` | Validate the proposed merge and retain a downloadable artifact. No Cloudflare credentials or publish. |
| `develop` push | Upload a version to `anonymize-dev`, smoke-test its immutable Version URL, deploy that exact version to 100%, then check `https://anonymize-dev.james-consulting-llc.workers.dev`. The production Worker is untouched. |
| `main` push | Apply the production switch, upload the verified export, check the Version URL when enabled, promote the exact version to 100% and check `https://anonymizedesktop.com`. |
| Other branch push with a covering open PR | Skip claims, audit, build and publish; the PR run owns validation and its Preview. |
| Other branch push without a covering open PR | Validate and publish the branch Preview, then smoke-test its unique Deployment URL. If a PR opens during the build, the push skips upload rather than overwriting the PR's tested merge. |
| Merged same-repository PR into `develop` or `main` | Delete only its matching Preview. Feature-branch cleanup confirms the branch has not advanced and no other open PR uses it; promotion-PR cleanup targets only its isolated `pr-<number>` Preview. No build, upload or promotion runs for the close event. |

The shared `develop` site is the production deployment of `anonymize-dev`,
not a named Preview and not the production Worker. CI tests the immutable
Version URL before promotion when enabled. Neither path runs a site
build with the deployment token. Immediately before each push upload and
version promotion, CI reads the
current branch head from GitHub. A PR upload additionally requires the PR to
remain open and trusted, unchanged head and base revisions, and the exact
tested merge ref to remain current. Its revision header identifies the tested
merge commit, not the feature branch head. An old re-run or failed lookup cannot
publish. Workflow concurrency never cancels an in-flight credentialed write;
Preview uploads and cleanup share their branch or promotion-PR concurrency key.
The apex custom domain `anonymizedesktop.com` is dashboard-managed and stays
on `anonymize`. CI does not configure DNS, routes or redirects. The dev site
has no custom domain: it is served only at
`https://anonymize-dev.james-consulting-llc.workers.dev` and its Version,
Preview and Deployment URLs.

[Cloudflare Workers Previews](https://developers.cloudflare.com/workers/previews/)
are isolated per branch and have their own settings and URLs. This project's
locked Wrangler version supports them, and `wrangler.json` has an empty
`previews` block because the Worker serves only static assets and has no
bindings. Cloudflare keeps `assets` at the top level and uploads the branch's
assets to that Preview. Preview URLs are public; Cloudflare adds `X-Robots-Tag:
noindex` for `workers.dev` Preview URLs. The unique Deployment URL is smoke-
tested, while the stable Preview URL continues to point to the latest branch
deployment. Feature Preview uploads never run the production promotion step.
With this workflow version, an already-merged feature branch revision cannot
recreate its Preview on a rerun; a newer branch revision is needed. Its cleanup
job is serialized with its publishing job for that branch and uses the
GitHub-hosted runner. If the branch advances or another open PR still uses it,
cleanup skips rather than deleting a Preview that may be in use.
Older workflow reruns retain their original publishing code and may lack these
guards. Do not rerun an older feature publisher during or after cleanup: it can
race cleanup or recreate the Preview if the branch head is unchanged.
To recover a merged Preview whose close event predates this cleanup, dispatch
the cleanup-only workflow from `develop` with its merged PR number and head
branch, replacing the placeholders with the actual PR number and branch:

```bash
gh workflow run site-policy.yml --ref develop -f cleanup_pr='<PR_NUMBER>' -f cleanup_ref='<FEATURE_BRANCH>'
```

The workflow revalidates the merged same-repository PR, current branch head and
open PRs. Manual dispatch cannot upload or promote a Worker.

### Publishing configuration

1. In the correct Cloudflare account, confirm both `anonymize` and `anonymize-dev`
   exist. Enable the `workers.dev` address, Version URLs and Preview URLs on
   `anonymize-dev`. CI reads them without credentials, so they are public.
   The production switch controls the production Worker's URL settings.
2. Create separate account-owned [**Workers → Editor** tokens](https://developers.cloudflare.com/workers/authorization/):
   a production token scoped only to `anonymize` and a preview token scoped only
   to `anonymize-dev`. CI does not need Worker creation/deletion, DNS, zone
   permissions, or a Pages token. Verify the preview token cannot modify the
   production Worker.
3. In GitHub **Settings → Environments**, use **secret** `CLOUDFLARE_API_TOKEN`
   and **secret** `CLOUDFLARE_ACCOUNT_ID` in each environment: the production
   token in `production`, and the preview token in both `preview` and
   `feature-preview`. Remove any production-capable token from repository or
   organization secret scope once the environment secrets and workflow are
   ready; an environment secret does not prevent a branch workflow from
   accessing a same-named repository or organization secret without that
   environment. Currently `feature-preview` has no deployment
   branch policy or protection rules. A feature-branch-only restriction would
   block PR publishing and cleanup: a PR build uses `refs/pull/<number>/merge`,
   a merged PR close uses its base branch ref, and manual cleanup runs on
   `develop`. Account for these refs before adding a restriction to
   `feature-preview`. Never put secrets in
   `NEXT_PUBLIC_*`, `public/`, or the Worker itself.
4. Keep the two Gitflow rulesets active, so changes reach `develop` and `main`
   only through pull requests. They require resolved threads but no approvals,
   so review workflow, Wrangler and publishing-tool changes before merging. Keep
   the `preview` environment limited to `develop` and `production` to `main`.
   Leave fork secrets disabled and avoid a second deploy trigger in Workers Builds. This workflow
   publishes only tested branch pushes and trusted same-repository PR merges
   after required checks; PRs can only publish isolated Previews, never promote
   production. It does not publish from manual dispatches, tags, or forks.
   Manual dispatch is reserved for deleting an already-merged PR's Preview.
5. Set the repository Actions variable `WORKERS_DEPLOY_ENABLED` to `true` to
   enable publishing; set it to `false` or remove it to pause publishing.

**Local check (no Cloudflare credentials):** use Node 24, Python 3 and the locked
CLI. From a fresh build, run the following; stop the local server with Ctrl+C.
These commands prepare and check a `dev` copy. For a production `full` export,
add `full` after the SHA in both Python commands. To view a CI artifact instead,
unpack it into an empty `out/`, skip `prepare`, and pass the source workflow's
commit SHA and the artifact's kind to the smoke test. For a PR, the SHA is the
tested merge commit, not necessarily your local HEAD.

```bash
npm ci && npm run build
npm ci --prefix .github/workers --ignore-scripts
python3 .github/workers/assets.py prepare out "$(git rev-parse HEAD)"
.github/workers/node_modules/.bin/wrangler dev --local --config wrangler.json
# In a second terminal:
python3 .github/workers/smoke.py http://127.0.0.1:8787 out "$(git rev-parse HEAD)"
```

**Local parked check:** start with no `out/` directory. The browser test needs
the root dependencies and Playwright Chromium; the parked build does not.

```bash
npm ci --prefix .github/workers --ignore-scripts
python3 .github/workers/assets.py prepare out "$(git rev-parse HEAD)" parked
python3 .github/workers/assets.py verify out "$(git rev-parse HEAD)" parked
python3 .github/workers/dev_smoke.py out "$(git rev-parse HEAD)" parked
node --test tests/parked.browser.test.mjs
```

**Recovery:** a failed smoke test never triggers an automatic rollback. Before
a production promotion it leaves traffic untouched. After a promotion, inspect
`wrangler deployments list --config wrangler.json`; confirm the failing version
is still current and the known-good version belongs to `anonymize`, then (with
operator authorization) use `wrangler rollback <known-good-version-id> --config wrangler.json`.
While parked, use `wrangler.parked.json` and only a known-good **parked**
version. If none exists, fix forward. Rollback by ID needs no Version URL and
does not restore trigger settings. Confirm the URL policy and recheck the apex.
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
  The browser favicon is `public/anonymize-favicon.svg`, the redacted A with an
  ink A on light browser themes and a light A on dark ones, so it stays visible
  on both.
  The SVG switches the A's fill with `@media (prefers-color-scheme: dark)`.
  Contrast, measured with the WCAG 2.x formula (3:1 is the minimum for a
  graphic under 1.4.11):
  - Ink A `#0B1B2B` on a white tab: 17.4:1.
  - Light A `#E8ECF1` on a dark tab `#202124`: 13.6:1.
  - Green bar `#1F8A57` on a white tab: 4.35:1.
  - Green bar on a dark tab `#202124`: 3.70:1.
  - Green bar on the ink A `#0B1B2B`: 4.01:1, and on the light A `#E8ECF1`: 3.66:1.
    The bar is one green in both themes.
  - Ink A on a dark tab would be 1.1:1. The theme switch means this case
    does not occur.
  `public/anonymize-apple-icon.png` is a 180x180 raster of
  `public/anonymize-mark-dark.svg` on the light brand background; regenerate it
  when that mark changes.
- **Repo boundaries.** See
  [`anonymize-docs/repos.md`](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/repos.md).

## Public manual

`/manual` and its four chapter routes are rendered at build time from
`features/manual/content/`. Chapter order, titles, and summaries live in
`features/manual/chapters.ts`. Keep the Markdown aligned with the preview's
actual capabilities; the product-claims check includes manual content.
Public pages link to the manual and privacy notes, not private repositories.

The home page states no limits. They live in
`features/manual/content/before-you-share.md` (and `es/`), shown on the manual
index. It has no Desktop manual page, so keep it when syncing chapters.
Contributor links in this README are not part of the published site.

Headings keep their English ids in Spanish, so a link such as
`/manual/settings#chapter-keep-job-history-and-export-diagnostics` works in
both languages. When you add or rename a Spanish heading, add its id to
`features/manual/markdown.ts`. `npm run test:manual` fails if a Spanish heading
id differs from the English one or an anchor link has no target.

Each page sets its own Open Graph and Twitter title, description and URL with
`lib/social-metadata.ts`, because crawlers don't run the client-side
translation. Next.js replaces the layout's `openGraph` and `twitter` objects
rather than merging them, so the helper repeats the shared fields.

After building, run `npx playwright install chromium` once, then
`npm run test:manual:browser` for light/dark axe checks, direct loads, keyboard
navigation, and 320px through 1440px layout checks against the local export.

See [`AGENTS.md`](AGENTS.md) for the stack and conventions.
