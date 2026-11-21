"""Treat the build artifact as site data, never as Worker code or configuration."""

import base64
import hashlib
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

PAGES = {"/": "index.html", "/privacy": "privacy.html"}
SUFFIXES = {".html", ".txt", ".js", ".css", ".woff2", ".svg", ".png", ".ico", ".webp", ".jpg"}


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
            digest = base64.b64encode(hashlib.sha256(data.encode()).digest()).decode()
            self.hashes.add(f"'sha256-{digest}'")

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


def prepare(out, sha, *, verify=False):
    if out.is_symlink() or not out.is_dir() or not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Missing export directory or invalid revision")
    pages = {}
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
            pages[rel.as_posix()] = page_assets(out, item).hashes
    for name in [*PAGES.values(), "404.html"]:
        if not (out / name).is_file() or not (out / name).stat().st_size:
            raise ValueError(f"Missing exported page: {name}")
    if (out / "index.html").read_bytes() == (out / "privacy.html").read_bytes():
        raise ValueError("Privacy must not fall through to the homepage")

    csp = content_security_policy(pages["404.html"])
    headers = (f"/*\n  Content-Security-Policy: {csp}\n  Strict-Transport-Security: max-age=31536000\n"
               "  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n"
               "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n"
               f"  X-Site-Revision: {sha}\n")
    rules = 1
    for filename, hashes in sorted(pages.items()):
        if filename == "404.html":
            continue
        route = "/" + filename.removesuffix(".html")
        aliases = ["/", "/index", "/index.html", "/index/"] if route == "/index" else [
            route, f"{route}.html", f"{route}/",
        ]
        for alias in aliases:
            # Detach first: Workers otherwise comma-joins matching CSP headers.
            headers += (f"\n{alias}\n  ! Content-Security-Policy\n"
                        f"  Content-Security-Policy: {content_security_policy(hashes)}\n")
            rules += 1
    if rules > 100:
        raise ValueError("Workers header rule limit exceeded")
    if any(len(line) > 2000 for line in headers.splitlines()):
        raise ValueError("Workers header line too long; split the CSP by page instead of weakening it")
    host_policy = out / "_headers"
    if verify:
        if not host_policy.is_file() or host_policy.read_bytes() != headers.encode():
            raise ValueError("Artifact headers do not match the reviewed policy and revision")
    else:
        host_policy.write_bytes(headers.encode())


if __name__ == "__main__":
    if sys.argv[1] not in {"prepare", "verify"}:
        sys.exit("Usage: assets.py prepare|verify OUT SHA")
    prepare(Path(sys.argv[2]), sys.argv[3], verify=sys.argv[1] == "verify")
