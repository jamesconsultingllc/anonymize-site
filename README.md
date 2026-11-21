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
the 404 response against that export in a local Worker using browser navigation
headers for HTML pages.

Publishing and cleanup require the repository Actions variables
`WORKERS_DEPLOY_ENABLED=true` and `SELF_HOSTED_DEPLOY_VERIFIED=true`. The latter
is unset by default. When publishing is enabled but runner verification is not,
the credential-free preflight fails explicitly and the credential-bearing job
is skipped. After required CI checks pass, pushes to
`develop` update the named Preview, pushes to `main` promote a verified
production version, and other branch pushes create isolated, branch-specific
Workers Previews. Pull requests, tags, and pushes to other repositories do not
publish. The owner manages Gitflow and reviews changes manually because GitHub
cannot enforce branch protection on the current private-repository plan; a
direct push can publish.
Checks for trusted pushes to any branch, including feature branches, and
same-repository PRs targeting `develop` or `main` use the organization's
self-hosted Linux runner; fork PRs use GitHub-hosted runners. Publishing and
merged-Preview cleanup also run on the self-hosted runner.

The routing expression is not a security boundary against a PR that changes the
workflow itself. Keep this repository private, forking disabled, and the runner
group restricted to trusted repositories and workflows. Before allowing
untrusted forks or making the repository public, move these jobs to hosted or
appropriately isolated ephemeral runners. A persistent runner that executes
same-repository PR code can be compromised and influence later jobs, including
credential-bearing publishing and cleanup. Job isolation and masked logs do
not protect secrets from a compromised persistent runner. Restrict its access
to trusted maintainers and maintain the runner host as sensitive infrastructure.
Wrangler disk logging is disabled and log sanitization enabled, but these
settings cannot guarantee a compromised runner will not persist secrets.

| Event | Result when both variables are `true` and checks pass |
| --- | --- |
| PR into `develop` or `main` (including forks) | Downloadable `tested-site-*` artifact for local preview. No Cloudflare credentials or publishing. |
| `develop` push | `wrangler preview --name develop` creates or updates the **named Worker Preview** at `https://develop.anonymizedesktop.com` after first success. No production traffic moves. |
| `main` push | Upload a production **version**, smoke-test its immutable Version URL, then deploy that exact version to 100% and check `https://anonymizedesktop.com`. |
| Other branch push | Run `wrangler preview --name <sanitized-branch>` and smoke-test that Preview's unique Deployment URL. Each branch has its own Preview settings; it does not change production traffic or the `develop` Preview. |
| Merged same-repository PR into `develop` or `main` | Delete only the matching feature Preview after confirming the branch has not advanced and no other open PR uses it. No build, upload or promotion runs for the close event. |

The shared `develop` Preview has its own configuration; it is **not** a second
Worker or a production Version URL. CI tests the unique deployment URL Wrangler
returns, not the moving `develop` alias. Version URLs on `main` use the production
version's resources. Neither path runs a site build with the deployment token.
Immediately before each upload and production promotion, CI reads the current
branch head from GitHub. An old re-run or failed lookup cannot publish.
The apex and Preview custom domain are dashboard-managed. CI does not configure
DNS, routes or redirects. With `workers.dev` previews enabled, the shared Preview
also has the alias `https://develop-anonymize.james-consulting-llc.workers.dev`.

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
self-hosted runner. If the branch advances or another open PR still uses it,
cleanup skips rather than deleting a Preview that may be in use.
Older workflow reruns retain their original publishing code and may lack these
guards. Do not rerun an older feature publisher during or after cleanup: it can
race cleanup or recreate the Preview if the branch head is unchanged.
In particular, the `ad91bda` workflow has no runner-verification guard: do not
rerun it, because it could expose deployment credentials on an unverified runner.
To recover a merged Preview whose close event predates this cleanup, dispatch
the cleanup-only workflow from `develop` with its merged PR number and head
branch, replacing the placeholders with the actual PR number and branch:

```bash
gh workflow run site-policy.yml --ref develop -f cleanup_pr='<PR_NUMBER>' -f cleanup_ref='<FEATURE_BRANCH>'
```

The workflow revalidates the merged same-repository PR, current branch head and
open PRs. Manual dispatch cannot upload or promote a Worker.

### Publishing configuration

1. In the correct Cloudflare account, confirm the `anonymize` Worker exists. If
   missing, have an operator create it once. Enable its `workers.dev` Version
   URLs for the pre-promotion check; the runner must be able to read smoke-test
   URLs without credentials.
   The [Workers Preview configuration](https://developers.cloudflare.com/workers/previews/configuration/)
   and `workers.dev` Preview URLs are already enabled in this repo. Preview
   content is public by default.
2. Create an account-owned [**Workers → Editor** token](https://developers.cloudflare.com/workers/authorization/)
   scoped to `anonymize`. Editor updates an existing Worker; CI does not need
   Worker creation/deletion, DNS, zone permissions, or a Pages token.
3. In GitHub **Settings → Secrets and variables → Actions**, use **secret**
   `CLOUDFLARE_API_TOKEN` and **secret** `CLOUDFLARE_ACCOUNT_ID`. A repository
   secret is only appropriate if *all* same-repo workflow authors are trusted.
   Otherwise create `preview`, `production`, and `feature-preview` GitHub
   environments and store both secrets only in the corresponding environments,
   not at repository scope. Currently `feature-preview` has no deployment
   branch policy or protection rules. A feature-branch-only restriction would
   block cleanup: a merged PR close uses its base branch ref, while manual
   cleanup runs on `develop`. Account for these refs and GitHub's plan support
   when configuring environment restrictions. Never put secrets in
   `NEXT_PUBLIC_*`, `public/`, or the Worker itself.
4. Manually follow Gitflow and review changes before pushing to `develop` or
   `main`, including workflow, Wrangler and publishing-tool changes. Apply the
   same review bar to both: a Worker Editor token available on `develop` can
   also change production. GitHub does not enforce this policy; direct pushes
   can publish. Restrict the `preview` environment to `develop` and
   `production` to `main` if the GitHub plan supports it. Leave fork secrets
   disabled and avoid a second deploy trigger in Workers Builds. This workflow
   publishes only on pushes to branches in this repository after required
   checks; it does not publish from PRs, manual dispatches, tags, or forks.
   Manual dispatch is reserved for deleting an already-merged feature Preview.
5. Before enabling self-hosted publishing, an organization administrator must
   verify that the `ubuntu-build` runner group is restricted to trusted
   repositories and workflows, that only trusted refs can reach it, and that
   the host isolates jobs and protects credentials from other jobs and users.
   The runner-group settings require organization administrator or runner-group
   access to inspect. Once verified, set the repository Actions variable
   `SELF_HOSTED_DEPLOY_VERIFIED` to exactly `true`. Remove it or set another
   value to block credential-bearing jobs until verification is complete again.
   Set `WORKERS_DEPLOY_ENABLED` to `true` to enable publishing; set it to
   `false` or remove it to pause publishing and cleanup.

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
