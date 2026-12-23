"""Plan CI, publish current trusted revisions, and consume Wrangler's result."""

import hashlib
import http.client
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote, urlencode
from uuid import UUID

from assets import parked_export, production_mode, site_mode

PRODUCTION_WORKER = "anonymize"
PREVIEW_WORKER = "anonymize-dev"
DOMAIN = "james-consulting-llc.workers.dev"
REPOSITORY = "jamesconsultingllc/anonymize-site"


def preview_name(ref, pr_number=None):
    prefix = "refs/heads/"
    if not ref.startswith(prefix):
        raise ValueError("Only branch refs can have a Workers Preview")
    branch = ref.removeprefix(prefix)
    if not branch or len(branch) > 255 or any(ord(char) <= 32 or ord(char) == 127 for char in branch):
        raise ValueError("Invalid branch name for a Workers Preview")
    if pr_number is not None and (
            type(pr_number) is not int or not 1 <= pr_number <= 9999999999):
        raise ValueError("Invalid pull request number for a Workers Preview")
    if ref in ("refs/heads/develop", "refs/heads/main"):
        if pr_number is not None:
            return f"pr-{pr_number}"
        raise ValueError("Reserved or empty branch cannot have a feature Preview")
    suffix = hashlib.sha256(branch.encode("utf-8")).hexdigest()[:12]
    max_slug = 63 - len(f"feature--{suffix}-{PREVIEW_WORKER}")
    slug = re.sub(r"[^a-z0-9-]+", "-", branch.lower()).strip("-")
    slug = re.sub(r"-+", "-", slug)[:max_slug].rstrip("-") or "branch"
    name = f"feature-{slug}-{suffix}"
    if len(f"{name}-{PREVIEW_WORKER}") > 63:
        raise ValueError("Workers Preview name exceeds the DNS label limit")
    return name


def cleanup_args(ref, pr_number=None):
    return ["preview", "delete", "--name", preview_name(ref, pr_number), "--skip-confirmation"]


def upload_args(event, ref, pr_number=None):
    if event == "pull_request" and pr_number is not None:
        return ["preview", "--name", preview_name(ref, pr_number)]
    if event != "push":
        raise ValueError("No Workers release path for this event/ref")
    if ref == "refs/heads/develop":
        return ["versions", "upload", "--name", PREVIEW_WORKER]
    if ref == "refs/heads/main":
        return ["versions", "upload"]
    if ref.startswith("refs/heads/"):
        return ["preview", "--name", preview_name(ref)]
    raise ValueError("No Workers release path for this event/ref")


def github_tip(ref):
    ref_path = quote(ref.removeprefix("refs/"), safe="/")
    endpoint = f"repos/{os.environ['GITHUB_REPOSITORY']}/git/ref/{ref_path}"
    return subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", endpoint, "--jq", ".object.sha"],
        text=True, timeout=15,
        env={k: v for k, v in os.environ.items() if not k.startswith("CLOUDFLARE_")},
    ).strip()


def github_tip_if_present(ref):
    ref_path = quote(ref.removeprefix("refs/"), safe="/")
    endpoint = f"repos/{os.environ['GITHUB_REPOSITORY']}/git/matching-refs/{ref_path}"
    refs = json.loads(subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", endpoint],
        text=True, timeout=15,
        env={k: v for k, v in os.environ.items() if not k.startswith("CLOUDFLARE_")},
    ))
    matches = [item["object"]["sha"] for item in refs if item.get("ref") == ref]
    if len(matches) > 1:
        raise ValueError("Ambiguous branch ref while checking a Workers Preview")
    return matches[0] if matches else None


def github_pull_requests(ref, state):
    prefix = "refs/heads/"
    if not ref.startswith(prefix):
        raise ValueError("Pull requests can only be queried for a branch ref")
    if state not in ("open", "closed", "all"):
        raise ValueError("Invalid pull request state")
    repository = os.environ["GITHUB_REPOSITORY"]
    owner, separator, _ = repository.partition("/")
    if not separator:
        raise ValueError("Cannot identify the repository owner")
    pulls = []
    page = 1
    while True:
        query = urlencode({"state": state, "head": f"{owner}:{ref.removeprefix(prefix)}",
                           "per_page": 100, "page": page})
        connection = http.client.HTTPSConnection("api.github.com", timeout=15)
        try:
            connection.request("GET", f"/repos/{repository}/pulls?{query}", headers={
                "Authorization": f"Bearer {os.environ['GH_TOKEN']}",
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "User-Agent": "anonymize-site-policy",
            })
            response = connection.getresponse()
            if response.status != 200:
                raise RuntimeError(f"GitHub pull request lookup failed (HTTP {response.status})")
            items = json.loads(response.read())
        finally:
            connection.close()
        if not isinstance(items, list) or len(items) > 100 \
                or any(not isinstance(pull, dict) for pull in items):
            raise ValueError("GitHub returned an invalid pull request response")
        pulls.extend(items)
        if len(items) < 100:
            return pulls
        page += 1


def github_pull_request(number):
    endpoint = f"repos/{os.environ['GITHUB_REPOSITORY']}/pulls/{number}"
    return json.loads(subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", endpoint],
        text=True, timeout=15,
        env={k: v for k, v in os.environ.items() if not k.startswith("CLOUDFLARE_")},
    ))


def github_merge_parents(sha):
    endpoint = f"repos/{os.environ['GITHUB_REPOSITORY']}/git/commits/{sha}"
    commit = json.loads(subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", endpoint],
        text=True, timeout=15,
        env={k: v for k, v in os.environ.items() if not k.startswith("CLOUDFLARE_")},
    ))
    parents = commit.get("parents")
    if commit.get("sha") != sha or not isinstance(parents, list) or len(parents) != 2:
        raise ValueError("Invalid tested pull request merge commit")
    revisions = [parent.get("sha") if isinstance(parent, dict) else None for parent in parents]
    if any(not isinstance(revision, str) or not re.fullmatch(r"[a-f0-9]{40}", revision)
           for revision in revisions):
        raise ValueError("Invalid tested pull request merge parents")
    return revisions


def has_open_pull_request(ref, repository=REPOSITORY, pull_requests=github_pull_requests):
    return any(
        pull.get("state") == "open"
        and pull.get("head", {}).get("ref") == ref.removeprefix("refs/heads/")
        and (pull.get("head", {}).get("repo") or {}).get("full_name") == repository
        and pull.get("base", {}).get("ref") in ("develop", "main")
        for pull in pull_requests(ref, "open")
    )


def pull_context(pull, repository):
    if not isinstance(pull, dict):
        raise ValueError("Invalid pull request metadata")
    number = pull.get("number")
    head, base = pull.get("head"), pull.get("base")
    if not isinstance(head, dict) or not isinstance(base, dict):
        raise ValueError("Invalid pull request branch metadata")
    if base.get("ref") not in ("develop", "main") \
            or (base.get("repo") or {}).get("full_name") != repository:
        raise ValueError("Pull request does not target this repository's develop or main")
    branch = head.get("ref")
    if not isinstance(branch, str):
        raise ValueError("Invalid pull request head branch")
    ref = f"refs/heads/{branch}"
    preview_name(ref, number)
    if number is None:
        raise ValueError("Missing pull request number")
    for revision in [head.get("sha"), base.get("sha")]:
        if not isinstance(revision, str) or not re.fullmatch(r"[a-f0-9]{40}", revision):
            raise ValueError("Invalid pull request revision")
    return {"number": number, "ref": ref, "head_sha": head["sha"],
            "base_ref": f"refs/heads/{base['ref']}",
            "trusted": (head.get("repo") or {}).get("full_name") == repository}


def build_plan(event_name, event, repository, ref, sha, pull_requests=github_pull_requests):
    plan = {"build": False, "publish": False, "ref": "", "preview_key": ""}
    if not isinstance(event, dict):
        raise ValueError("Invalid GitHub event payload")
    if event_name == "workflow_dispatch" or (
            event_name == "pull_request" and event.get("action") == "closed"):
        return plan
    if event.get("repository", {}).get("full_name") != repository:
        raise ValueError("Event repository does not match this run")
    if not re.fullmatch(r"[a-f0-9]{40}", sha):
        raise ValueError("Invalid tested revision")
    if event_name == "pull_request":
        if event.get("action") not in ("opened", "synchronize", "reopened", "edited"):
            raise ValueError("Unsupported pull request build event")
        if event.get("action") == "edited":
            changes = event.get("changes", {})
            if not isinstance(changes, dict):
                raise ValueError("Invalid pull request edit metadata")
            if "base" not in changes:
                print("Skipping PR checks: the edit did not change the base.")
                return plan
            if not isinstance(changes["base"], dict):
                raise ValueError("Invalid pull request base-change metadata")
        context = pull_context(event.get("pull_request"), repository)
        if ref != f"refs/pull/{context['number']}/merge":
            raise ValueError("Pull request build must test its merge ref")
        if event["pull_request"].get("state") != "open" or event["pull_request"].get("merged_at"):
            raise ValueError("Only an open pull request can build a Preview")
        plan.update(build=True, publish=repository == REPOSITORY and context["trusted"],
                    ref=context["ref"],
                    preview_key=(preview_name(context["ref"], context["number"])
                                 if context["ref"] in ("refs/heads/develop", "refs/heads/main")
                                 else context["ref"].removeprefix("refs/heads/")))
    elif event_name == "push":
        if event.get("deleted") is True:
            return plan
        if event.get("ref") != ref:
            raise ValueError("Push ref does not match this run")
        reserved = ref in ("refs/heads/develop", "refs/heads/main")
        if not reserved:
            preview_name(ref)
            if has_open_pull_request(ref, repository, pull_requests):
                print("Skipping branch checks: an open PR validates this branch's proposed merge.")
                return plan
        plan.update(build=True, publish=repository == REPOSITORY, ref=ref,
                    preview_key=ref.removeprefix("refs/heads/"))
    else:
        raise ValueError("Unsupported site build event")
    return plan


def run_wrangler(args):
    config = "wrangler.json"
    if args[0] == "preview":
        args = [*args, "--worker-name", PREVIEW_WORKER]
        if args[1:2] != ["delete"]:
            args = [*args, "--json"]
    elif "--name" not in args and production_mode() == "parked":
        config = "wrangler.parked.json"
    subprocess.run([".github/workers/node_modules/.bin/wrangler", *args, "--config", config],
                   check=True, env={k: v for k, v in os.environ.items() if k != "GH_TOKEN"})


def delete_preview(args):
    name = args[3]
    account = quote(os.environ["CLOUDFLARE_ACCOUNT_ID"], safe="")
    connection = http.client.HTTPSConnection("api.cloudflare.com", timeout=15)
    try:
        connection.request(
            "GET", f"/client/v4/accounts/{account}/workers/workers/{PREVIEW_WORKER}/previews/{quote(name, safe='')}",
            headers={"Authorization": f"Bearer {os.environ['CLOUDFLARE_API_TOKEN']}"},
        )
        response = connection.getresponse()
        payload = json.loads(response.read(65537))
        errors = payload.get("errors")
        if (response.status == 404 and payload.get("success") is False
                and isinstance(errors, list) and len(errors) == 1
                and isinstance(errors[0], dict) and errors[0].get("code") == 10025):
            print("Feature Preview was already absent.")
            return
        if response.status != 200 or payload.get("success") is not True:
            raise RuntimeError(f"Cloudflare Preview lookup failed (HTTP {response.status})")
    finally:
        connection.close()
    run_wrangler(args)


def cleanup_preview(event, event_name, repository, read_tip=github_tip_if_present,
                    pull_requests=github_pull_requests, write=delete_preview):
    if not isinstance(event, dict):
        raise ValueError("Invalid GitHub event payload")
    if repository != REPOSITORY:
        raise ValueError("Preview cleanup is restricted to the site repository")

    if event_name == "pull_request":
        if event.get("action") != "closed":
            raise ValueError("Preview cleanup requires a closed pull request")
        pull = event.get("pull_request")
        if not isinstance(pull, dict):
            raise ValueError("Invalid pull request event payload")
        if pull.get("merged") is not True:
            raise ValueError("Preview cleanup requires a merged pull request")
    elif event_name == "workflow_dispatch":
        inputs = event.get("inputs")
        if not isinstance(inputs, dict):
            raise ValueError("Invalid manual cleanup inputs")
        number = inputs.get("cleanup_pr", "")
        branch = inputs.get("cleanup_ref", "")
        if (not re.fullmatch(r"[1-9][0-9]*", str(number))
                or not isinstance(branch, str) or not 1 <= len(branch) <= 255):
            raise ValueError("Manual cleanup requires a pull request number and branch")
        ref = f"refs/heads/{branch}"
        preview_name(ref, int(number))
        candidates = pull_requests(ref, "all")
        pull = next((item for item in candidates if item.get("number") == int(number)), None)
        if pull is None or not pull.get("merged_at"):
            raise ValueError("Manual cleanup requires a merged pull request for this branch")
        pull_head = pull.get("head")
        if not isinstance(pull_head, dict) or pull_head.get("ref") != branch:
            raise ValueError("Manual cleanup branch does not match the merged pull request")
    else:
        raise ValueError("Preview cleanup is only available after a merge or by manual recovery")

    base = pull.get("base")
    head = pull.get("head")
    if not isinstance(base, dict) or not isinstance(head, dict):
        raise ValueError("Pull request branch metadata is invalid")
    if base.get("ref") not in ("develop", "main"):
        raise ValueError("Preview cleanup is restricted to develop or main pull requests")
    head_repository = head.get("repo")
    if not isinstance(head_repository, dict) or head_repository.get("full_name") != repository:
        raise ValueError("Preview cleanup is restricted to same-repository branches")
    branch = head.get("ref")
    ref = f"refs/heads/{branch}" if isinstance(branch, str) else ""
    number = pull.get("number")
    preview_name(ref, number)
    head_sha = head.get("sha")
    if not isinstance(head_sha, str) or not re.fullmatch(r"[a-f0-9]{40}", head_sha):
        raise ValueError("Pull request head revision is invalid")
    # A promotion PR owns pr-N, never the shared branch Preview.
    if ref in ("refs/heads/develop", "refs/heads/main"):
        write(cleanup_args(ref, number))
        return True
    if pull_requests(ref, "open"):
        return False
    current_tip = read_tip(ref)
    if current_tip is not None and current_tip != head_sha:
        return False
    write(cleanup_args(ref))
    return True


def has_merged_pull_request(ref, sha):
    return any(
        pull.get("merged_at") and pull.get("head", {}).get("sha") == sha
        for pull in github_pull_requests(ref, "closed")
    )


def mutate(action, event, ref, sha, version, read_tip=github_tip, write=run_wrangler,
           merged_pull_request=has_merged_pull_request, event_payload=None,
           read_pull=github_pull_request, open_pull_request=has_open_pull_request,
           read_merge_parents=github_merge_parents):
    if event == "pull_request":
        if action != "upload" or not isinstance(event_payload, dict):
            raise ValueError("Pull requests can only upload their tested Preview")
        snapshot = pull_context(event_payload.get("pull_request"), REPOSITORY)
        plan = build_plan(event, event_payload, REPOSITORY,
                          f"refs/pull/{snapshot['number']}/merge", sha)
        if not plan["publish"] or plan["ref"] != ref:
            raise ValueError("Cannot publish: untrusted or mismatched pull request")
        current = read_pull(snapshot["number"])
        if not isinstance(current, dict) or current.get("state") != "open" \
                or current.get("merged_at") or pull_context(current, REPOSITORY) != snapshot:
            raise ValueError("Cannot publish: pull request closed or its head/base changed")
        # GitHub's PR base.sha can be stale; the tested merge records the actual base.
        base_sha, head_sha = read_merge_parents(sha)
        if head_sha != snapshot["head_sha"]:
            raise ValueError("Cannot publish: tested merge has a different pull request head")
        for target, expected in [(snapshot["ref"], snapshot["head_sha"]),
                                 (snapshot["base_ref"], base_sha),
                                 (f"refs/pull/{snapshot['number']}/merge", sha)]:
            if read_tip(target) != expected:
                raise ValueError("Cannot publish: tested pull request merge is no longer current")
        write(upload_args(event, ref, snapshot["number"]))
        return True
    if event_payload is not None and (
            event_payload.get("ref") != ref
            or event_payload.get("repository", {}).get("full_name") != REPOSITORY):
        raise ValueError("Cannot publish: push ref or repository does not match this run")
    args = upload_args(event, ref)
    if action == "promote" and event == "push" \
            and ref in ("refs/heads/develop", "refs/heads/main") and version:
        args = ["versions", "deploy", f"{UUID(version)}@100%", "--yes"]
        if ref == "refs/heads/develop":
            args.extend(["--name", PREVIEW_WORKER])
    elif action == "restore-urls" and event == "push" and ref == "refs/heads/main" \
            and production_mode() == "full":
        args = ["triggers", "deploy"]
    elif action != "upload":
        raise ValueError("Only develop or main may promote a verified version")
    # A GitHub re-run retains its original GITHUB_SHA. Look up the tip anew for each write.
    if not re.fullmatch(r"[a-f0-9]{40}", sha) or read_tip(ref) != sha:
        raise ValueError("Cannot publish: run revision is not the current trusted branch head")
    if action == "upload" and ref not in ("refs/heads/develop", "refs/heads/main") \
            and merged_pull_request(ref, sha):
        raise ValueError("Cannot publish: this feature revision was already merged")
    if action == "upload" and ref not in ("refs/heads/develop", "refs/heads/main") \
            and open_pull_request(ref):
        print("Preview upload skipped: an open PR now owns this branch's Preview.")
        return False
    if action == "upload" and ref == "refs/heads/main" and production_mode() == "parked":
        # Version uploads/deployments alone don't change workers.dev or Version URL routing.
        write(["triggers", "deploy"])
        if read_tip(ref) != sha:
            raise ValueError("Cannot upload: production branch advanced during trigger update")
    write(args)
    return True


def release_record(ref, records, event="push", pr_number=None):
    args = upload_args(event, ref, pr_number)
    is_preview = args[0] == "preview"
    kind = "preview" if is_preview else "version-upload"
    worker = PREVIEW_WORKER if is_preview or ref == "refs/heads/develop" else PRODUCTION_WORKER
    matches = [r for r in records if r.get("type") == kind and r.get("worker_name") == worker]
    if len(matches) != 1:
        raise ValueError("Missing or ambiguous Wrangler result for the expected Worker")
    record = matches[0]
    expected_name = args[2] if is_preview else None
    if is_preview and record.get("preview_name") == expected_name:
        stable = f"https://{expected_name}-{worker}.{DOMAIN}"
        if record.get("preview_urls") != [stable]:
            raise ValueError("Missing, unexpected or ambiguous stable Workers Preview URL")
        deployment = record.get("deployment_id")
        if not isinstance(deployment, str) or not re.fullmatch(r"[0-9a-f]{8}|[0-9a-f]{32}|[0-9a-f-]{36}", deployment):
            raise ValueError("Invalid Preview deployment ID")
        if len(deployment) == 36 and str(UUID(deployment)) != deployment:
            raise ValueError("Invalid Preview deployment ID")
        # Workers may use the short ID in the hostname. Never accept a sibling deployment.
        expected = {f"https://{label}-{worker}.{DOMAIN}" for label in (deployment, deployment[:8])}
        urls = [url for url in record.get("deployment_urls", []) if url in expected]
        if len(urls) == 1 and urls[0] not in record.get("preview_urls", []):
            return urls[0], ""
    elif not is_preview and ref in ("refs/heads/develop", "refs/heads/main"):
        version = str(UUID(record["version_id"]))
        if site_mode(event, ref) == "parked":
            if record.get("preview_url") or record.get("preview_alias_url"):
                raise ValueError("Production Version URLs are still enabled while parked")
            return "", version
        if worker == PRODUCTION_WORKER and "preview_url" not in record and not record.get("preview_alias_url"):
            # First release after parking: require the live parked notice before promotion.
            require_parked_apex()
            return "", version
        if record.get("preview_url") == f"https://{version[:8]}-{worker}.{DOMAIN}":
            return record["preview_url"], version
    raise ValueError("Wrangler did not return an immutable deployment URL for the release")


def require_parked_apex():
    files, _ = parked_export()
    expected = files["index.html"]
    client = http.client.HTTPSConnection("anonymizedesktop.com", timeout=8)
    try:
        client.request("GET", "/", headers={"User-Agent": "anonymize-site-smoke/1.0", "Accept": "text/html"})
        response = client.getresponse()
        if (response.status != 200 or response.getheader("X-Robots-Tag") != "noindex"
                or response.read(len(expected) + 1) != expected):
            raise ValueError("Missing production Version URL but the apex is not parked")
    finally:
        client.close()


def wrangler_records():
    return [json.loads(line) for line in Path(os.environ["WRANGLER_OUTPUT_FILE_PATH"]).read_text().splitlines()]


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ("plan", "upload", "promote", "restore-urls", "cleanup", "result"):
        sys.exit("Usage: release.py plan|upload|result|promote|restore-urls|cleanup")
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    if sys.argv[1:] == ["plan"]:
        plan = build_plan(os.environ["GITHUB_EVENT_NAME"], event, os.environ["GITHUB_REPOSITORY"],
                          os.environ["GITHUB_REF"], os.environ["GITHUB_SHA"])
        if plan["build"]:
            plan["mode"] = site_mode(os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"])
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            for key, value in plan.items():
                print(f"{key}={str(value).lower() if isinstance(value, bool) else value}", file=file)
    elif sys.argv[1:] in (["upload"], ["promote"], ["restore-urls"]):
        published = mutate(sys.argv[1], os.environ["GITHUB_EVENT_NAME"],
                           os.environ.get("RELEASE_REF", os.environ["GITHUB_REF"]),
                           os.environ["GITHUB_SHA"], os.environ.get("VERSION"), event_payload=event)
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            print(f"published={str(published).lower()}", file=file)
    elif sys.argv[1:] == ["cleanup"]:
        cleaned = cleanup_preview(event, os.environ["GITHUB_EVENT_NAME"],
                                  os.environ["GITHUB_REPOSITORY"])
        print("Feature Preview deleted or already absent." if cleaned else
              "Feature Preview cleanup skipped because the branch advanced or another pull request remains open.")
    elif sys.argv[1:] == ["result"]:
        number = event.get("pull_request", {}).get("number")
        url, version = release_record(os.environ.get("RELEASE_REF", os.environ["GITHUB_REF"]),
                                      wrangler_records(), os.environ["GITHUB_EVENT_NAME"], number)
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            print(f"url={url}\nversion={version}", file=file)
