"""Publish eligible pushes and consume Wrangler's machine-readable result."""

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote
from uuid import UUID

WORKER = "anonymize"
DOMAIN = "james-consulting-llc.workers.dev"
CUSTOM_DOMAIN = "anonymizedesktop.com"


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


def run_wrangler(args):
    if args[0] == "preview":
        args = [*args, "--json"]
    subprocess.run([".github/workers/node_modules/.bin/wrangler", *args, "--config", "wrangler.json"],
                   check=True, env={k: v for k, v in os.environ.items() if k != "GH_TOKEN"})


def mutate(action, event, ref, sha, version, read_tip=github_tip, write=run_wrangler):
    args = upload_args(event, ref)
    if action == "promote" and ref == "refs/heads/main" and version:
        args = ["versions", "deploy", f"{UUID(version)}@100%", "--yes"]
    elif action != "upload":
        raise ValueError("Only main may promote a verified version")
    # A GitHub re-run retains its original GITHUB_SHA. Look up the tip anew for each write.
    if not re.fullmatch(r"[a-f0-9]{40}", sha) or read_tip(ref) != sha:
        raise ValueError("Cannot publish: run revision is not the current trusted branch head")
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
    elif sys.argv[1:] == ["result"]:
        records = [json.loads(line) for line in Path(os.environ["WRANGLER_OUTPUT_FILE_PATH"]).read_text().splitlines()]
        url, version = release_record(os.environ["GITHUB_REF"], records)
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            print(f"url={url}\nversion={version}", file=file)
    else:
        sys.exit("Usage: release.py upload|result|promote")
