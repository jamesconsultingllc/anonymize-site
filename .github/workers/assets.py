"""Treat the build artifact as site data, never as Worker code or configuration."""

import base64
import hashlib
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

PAGES = {"/": "index.html", "/privacy": "privacy.html"}
SUFFIXES = {".html", ".txt", ".js", ".css", ".woff2", ".svg", ".png", ".ico", ".webp", ".jpg"}
ROOT = Path(__file__).resolve().parents[2]
PRODUCTION_MODE = Path(__file__).with_name("production-mode")
# Every full build except a production release: develop, PRs, feature Previews and local builds.
DEV_ROBOTS_TAG = "noindex, nofollow, noarchive, nosnippet, noimageindex"
# Search engines may crawl only to read the noindex header; other bots stay out.
DEV_ROBOTS = (b"# Development copy. Search engines may read it only to see the noindex header.\n"
              b"User-agent: Googlebot\nUser-agent: Bingbot\nUser-agent: DuckDuckBot\nUser-agent: Applebot\n"
              b"Disallow:\n\nUser-agent: *\nDisallow: /\n")


def production_mode():
    try:
        mode = PRODUCTION_MODE.read_text(encoding="ascii").removesuffix("\n")
    except FileNotFoundError as error:
        raise ValueError("Missing production-mode") from error
    if mode not in {"parked", "full"}:
        raise ValueError("production-mode must be exactly parked or full")
    return mode


def site_mode(event, ref):
    """parked or full for a production release, otherwise dev: the full site marked noindex."""
    mode = production_mode()
    return mode if event == "push" and ref == "refs/heads/main" else "dev"


def hash_source(data):
    digest = base64.b64encode(hashlib.sha256(data).digest()).decode()
    return f"'sha256-{digest}'"


def parked_export():
    template = (ROOT / "parked/index.html").read_text(encoding="utf-8")
    logo = (ROOT / "public/anonymize-horizontal-dark.svg").read_bytes()
    for token, color in [("{{ink-logo}}", b"#0B1B2B"), ("{{white-logo}}", b"#FFFFFF")]:
        svg = logo.replace(b"#0B1B2B", color)
        template = template.replace(token, "data:image/svg+xml;base64," + base64.b64encode(svg).decode())
    style = template.split("<style>", 1)[1].split("</style>", 1)[0]
    csp = (f"default-src 'none'; script-src 'none'; style-src {hash_source(style.encode())}; "
           "img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    return {
        "index.html": template.encode(),
        "404.html": template.encode(),
        "robots.txt": (ROOT / "parked/robots.txt").read_bytes(),
        "_redirects": b"/ /index.html 200\n",
    }, csp


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.chunks = set()
        self.hashes = set()
        self.inline = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script":
            self.inline = "src" not in attrs
            if not self.inline:
                self.chunks.add(attrs["src"])
        elif tag == "link" and attrs.get("rel") == "stylesheet":
            self.chunks.add(attrs.get("href"))

    def handle_data(self, data):
        if self.inline:
            self.hashes.add(hash_source(data.encode()))

    def handle_endtag(self, tag):
        if tag == "script":
            self.inline = False


def page_assets(out, html):
    page = Page()
    page.feed(html.read_text(encoding="utf-8"))
    page.close()
    for path in page.chunks:
        if not (path and re.fullmatch(r"/_next/static/[\w./~-]+\.(css|js)", path, re.ASCII)
                and ".." not in path.split("/") and (out / path[1:]).is_file()):
            raise ValueError("Missing or non-local script/stylesheet in exported HTML")
    return page


def content_security_policy(hashes):
    scripts = " ".join(["'self'", *sorted(hashes)])
    return (f"default-src 'self'; script-src {scripts}; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")


def full_export_policy(out, verify):
    hashes = set()
    for item in out.rglob("*"):
        rel = item.relative_to(out)
        # Next retains the parameter name; Windows emits nested paths, Linux a flat filename.
        manual_segment = (item.is_dir() and item.name == "$d$slug" and len(rel.parts) == 4
                          and rel.parts[0] == "manual" and rel.parts[2] == "__next.manual")
        manual_payload = (item.is_file() and item.name == "__next.manual.$d$slug.__PAGE__.txt"
                          and len(rel.parts) == 3 and rel.parts[0] == "manual")
        if item.is_symlink() or not (manual_segment or manual_payload or
                re.fullmatch(r"[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*", item.name)):
            raise ValueError("Link, hidden file or unexpected asset path in export")
        if item.is_dir():
            if item.name in {"node_modules", "functions", "_worker.js"}:
                raise ValueError("Unexpected server or tooling directory in export")
            continue
        if verify and rel.as_posix() == "_headers" and item.is_file():
            continue
        if not item.is_file() or item.suffix not in SUFFIXES:
            raise ValueError("Unexpected file type or hosting configuration in export")
        if item.suffix == ".js" and rel.parts[:2] != ("_next", "static"):
            raise ValueError("Only Next browser chunks may contain JavaScript files")
        if item.suffix == ".html":
            hashes.update(page_assets(out, item).hashes)
    for name in [*PAGES.values(), "404.html"]:
        if not (out / name).is_file() or not (out / name).stat().st_size:
            raise ValueError(f"Missing exported page: {name}")
    if (out / "index.html").read_bytes() == (out / "privacy.html").read_bytes():
        raise ValueError("Privacy must not fall through to the homepage")

    return content_security_policy(hashes)


def host_headers(csp, sha):
    headers = (f"/*\n  content-security-policy: {csp}\n  Strict-Transport-Security: max-age=31536000\n"
               "  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n"
               "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n"
               f"  X-Site-Revision: {sha}\n")
    if any(len(line) > 2000 for line in headers.splitlines()):
        raise ValueError("Workers header line too long; reduce exported inline scripts instead of weakening the CSP")
    return headers.encode()


def prepare(out, sha, *, verify=False, mode="dev"):
    if out.is_symlink() or not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Invalid export directory or revision")
    if mode == "parked":
        files, csp = parked_export()
        # no-transform prevents Cloudflare from injecting JavaScript Detections into the notice.
        files["_headers"] = host_headers(csp, sha) + (
            b"  X-Robots-Tag: noindex\n  Cache-Control: no-store, no-transform\n"
        )
        if not verify:
            # Never overlay or reuse a full export.
            out.mkdir()
            for name, data in files.items():
                (out / name).write_bytes(data)
        if not out.is_dir() or {p.name for p in out.iterdir()} != files.keys():
            raise ValueError("Missing or unexpected file in parked artifact")
        for name, data in files.items():
            path = out / name
            if path.is_symlink() or not path.is_file() or path.read_bytes() != data:
                raise ValueError(f"Parked artifact does not match reviewed source: {name}")
        return
    if mode not in {"full", "dev"} or not out.is_dir():
        raise ValueError("Invalid export mode or missing export directory")
    headers = host_headers(full_export_policy(out, verify), sha)
    robots = out / "robots.txt"
    if mode == "dev":
        headers += f"  X-Robots-Tag: {DEV_ROBOTS_TAG}\n".encode()
        if not verify:
            robots.write_bytes(DEV_ROBOTS)
        if not robots.is_file() or robots.read_bytes() != DEV_ROBOTS:
            raise ValueError("Dev artifact must serve the development robots.txt")
    elif robots.is_file() and robots.read_bytes() == DEV_ROBOTS:
        raise ValueError("Production artifact must not contain the development robots.txt")
    host_policy = out / "_headers"
    if verify:
        if not host_policy.is_file() or host_policy.read_bytes() != headers:
            raise ValueError("Artifact headers do not match the reviewed policy and revision")
    else:
        host_policy.write_bytes(headers)


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5) or sys.argv[1] not in {"prepare", "verify"}:
        sys.exit("Usage: assets.py prepare|verify OUT SHA [dev|full|parked]")
    mode = sys.argv[4] if len(sys.argv) == 5 else "dev"
    if os.environ.get("GITHUB_ACTIONS") == "true" and mode != site_mode(
            os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"]):
        sys.exit("Artifact mode does not match the release target")
    prepare(Path(sys.argv[2]), sys.argv[3], verify=sys.argv[1] == "verify", mode=mode)
