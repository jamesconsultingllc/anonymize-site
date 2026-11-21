"""Publish eligible pushes and consume Wrangler's machine-readable result."""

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

WORKER = "anonymize"
DOMAIN = "james-consulting-llc.workers.dev"
CUSTOM_DOMAIN = "anonymizedesktop.com"
REPOSITORY = "jamesconsultingllc/anonymize-site"


def preview_name(ref):
    prefix = "refs/heads/"
    if not ref.startswith(prefix):
        raise ValueError("Only branch refs can have a Workers Preview")
    branch = ref.removeprefix(prefix)
    if not branch or ref in ("refs/heads/develop", "refs/heads/main"):
        raise ValueError("Reserved or empty branch cannot have a feature Preview")
    slug = re.sub(r"[^a-z0-9-]+", "-", branch.lower()).strip("-")
    slug = re.sub(r"-+", "-", slug)[:32].rstrip("-") or "branch"
    suffix = hashlib.sha256(branch.encode("utf-8")).hexdigest()[:12]
    name = f"feature-{slug}-{suffix}"
    if len(f"{name}-{WORKER}") > 63:
        raise ValueError("Workers Preview name exceeds the DNS label limit")
    return name


def cleanup_args(ref):
    return ["preview", "delete", "--name", preview_name(ref), "--skip-confirmation"]


def upload_args(event, ref):
    if event != "push":
        raise ValueError("No Workers release path for this event/ref")
    if ref == "refs/heads/develop":
        return ["preview", "--name", "develop", "--ignore-base-config"]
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
    query = urlencode({"state": state, "head": f"{owner}:{ref.removeprefix(prefix)}", "per_page": 100})
    endpoint = f"repos/{repository}/pulls?{query}"
    pages = json.loads(subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", "--paginate", "--slurp", endpoint],
        text=True, timeout=15,
        env={k: v for k, v in os.environ.items() if not k.startswith("CLOUDFLARE_")},
    ))
    if not isinstance(pages, list) or any(not isinstance(page, list) for page in pages):
        raise ValueError("GitHub returned an invalid pull request response")
    return [pull for page in pages for pull in page]


def run_wrangler(args):
    if args[0] == "preview" and args[1:2] != ["delete"]:
        args = [*args, "--json"]
    subprocess.run([".github/workers/node_modules/.bin/wrangler", *args, "--config", "wrangler.json"],
                   check=True, env={k: v for k, v in os.environ.items() if k != "GH_TOKEN"})


def delete_preview(args):
    name = args[3]
    account = quote(os.environ["CLOUDFLARE_ACCOUNT_ID"], safe="")
    connection = http.client.HTTPSConnection("api.cloudflare.com", timeout=15)
    try:
        connection.request(
            "GET", f"/client/v4/accounts/{account}/workers/workers/{WORKER}/previews/{quote(name, safe='')}",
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
        preview_name(ref)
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
    preview_name(ref)
    head_sha = head.get("sha")
    if not isinstance(head_sha, str) or not re.fullmatch(r"[a-f0-9]{40}", head_sha):
        raise ValueError("Pull request head revision is invalid")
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
           merged_pull_request=has_merged_pull_request):
    args = upload_args(event, ref)
    if action == "promote" and ref == "refs/heads/main" and version:
        args = ["versions", "deploy", f"{UUID(version)}@100%", "--yes"]
    elif action != "upload":
        raise ValueError("Only main may promote a verified version")
    # A GitHub re-run retains its original GITHUB_SHA. Look up the tip anew for each write.
    if not re.fullmatch(r"[a-f0-9]{40}", sha) or read_tip(ref) != sha:
        raise ValueError("Cannot publish: run revision is not the current trusted branch head")
    if action == "upload" and ref not in ("refs/heads/develop", "refs/heads/main") \
            and merged_pull_request(ref, sha):
        raise ValueError("Cannot publish: this feature revision was already merged")
    write(args)


def release_record(ref, records):
    args = upload_args("push", ref)
    is_preview = args[0] == "preview"
    kind = "preview" if is_preview else "version-upload"
    matches = [r for r in records if r.get("type") == kind and r.get("worker_name") == WORKER]
    if len(matches) != 1:
        raise ValueError("Missing or ambiguous Wrangler result for the expected Worker")
    record = matches[0]
    if is_preview and ref == "refs/heads/develop" and record.get("preview_name") == "develop":
        suffixes = "|".join(map(re.escape, [f"{WORKER}.{DOMAIN}", f"develop.{CUSTOM_DOMAIN}"]))
        for url in record.get("deployment_urls", []):
            if (re.fullmatch(rf"https://[a-z0-9-]+-(?:{suffixes})", url)
                    and url != f"https://develop-{WORKER}.{DOMAIN}"
                    and url not in record.get("preview_urls", [])):
                return url, ""
    elif is_preview and record.get("preview_name") == preview_name(ref):
        suffix = re.escape(f"{WORKER}.{DOMAIN}")
        for url in record.get("deployment_urls", []):
            if (re.fullmatch(rf"https://[a-z0-9-]+-{suffix}", url)
                    and url not in record.get("preview_urls", [])):
                return url, ""
    elif ref == "refs/heads/main":
        version = str(UUID(record["version_id"]))
        if record.get("preview_url") == f"https://{version[:8]}-{WORKER}.{DOMAIN}":
            return record["preview_url"], version
    raise ValueError("Wrangler did not return an immutable deployment URL for the release")


if __name__ == "__main__":
    if sys.argv[1:] in (["upload"], ["promote"]):
        mutate(sys.argv[1], os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"],
               os.environ["GITHUB_SHA"], os.environ.get("VERSION"))
    elif sys.argv[1:] == ["cleanup"]:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
        cleaned = cleanup_preview(event, os.environ["GITHUB_EVENT_NAME"],
                                  os.environ["GITHUB_REPOSITORY"])
        print("Feature Preview deleted or already absent." if cleaned else
              "Feature Preview cleanup skipped because the branch advanced or another pull request remains open.")
    elif sys.argv[1:] == ["result"]:
        records = [json.loads(line) for line in Path(os.environ["WRANGLER_OUTPUT_FILE_PATH"]).read_text().splitlines()]
        url, version = release_record(os.environ["GITHUB_REF"], records)
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            print(f"url={url}\nversion={version}", file=file)
    else:
        sys.exit("Usage: release.py upload|result|promote|cleanup")
