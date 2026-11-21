"""Publish from exact trusted refs and consume Wrangler's machine-readable result."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path
from uuid import UUID

WORKER = "anonymize"
DOMAIN = "james-consulting-llc.workers.dev"
CUSTOM_DOMAIN = "anonymizedesktop.com"


def upload_args(event, ref):
    if event == "push" and ref == "refs/heads/develop":
        return ["preview", "--name", "develop", "--ignore-base-config"]
    if event == "push" and ref == "refs/heads/main":
        return ["versions", "upload"]
    raise ValueError("No Workers release path for this event/ref")


def release_record(ref, records):
    is_preview = upload_args("push", ref)[0] == "preview"
    kind = "preview" if is_preview else "version-upload"
    matches = [r for r in records if r.get("type") == kind and r.get("worker_name") == WORKER]
    if len(matches) != 1:
        raise ValueError("Missing or ambiguous Wrangler result for the expected Worker")
    record = matches[0]
    if is_preview and record.get("preview_name") == "develop":
        suffixes = "|".join(map(re.escape, [f"{WORKER}.{DOMAIN}", f"develop.{CUSTOM_DOMAIN}"]))
        for url in record["deployment_urls"]:
            if (re.fullmatch(rf"https://[a-z0-9-]+-(?:{suffixes})", url)
                    and url != f"https://develop-{WORKER}.{DOMAIN}" and url not in record["preview_urls"]):
                return url, ""
    elif not is_preview:
        version = str(UUID(record["version_id"]))
        if record.get("preview_url") == f"https://{version[:8]}-{WORKER}.{DOMAIN}":
            return record["preview_url"], version
    raise ValueError("Wrangler did not return an immutable deployment URL for the release")


if __name__ == "__main__":
    args = upload_args(os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"])
    if sys.argv[1:] == ["upload"]:
        subprocess.run([".github/workers/node_modules/.bin/wrangler", *args, "--config", "wrangler.json"], check=True)
    elif sys.argv[1:] == ["result"]:
        records = [json.loads(line) for line in Path(os.environ["WRANGLER_OUTPUT_FILE_PATH"]).read_text().splitlines()]
        url, version = release_record(os.environ["GITHUB_REF"], records)
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
            print(f"url={url}\nversion={version}", file=file)
    else:
        sys.exit("Usage: release.py upload|result")
