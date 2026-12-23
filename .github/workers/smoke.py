"""Check Workers asset routing and bytes without executing the site or following redirects."""

import http.client
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit

from assets import (
    DEV_ROBOTS,
    DEV_ROBOTS_TAG,
    PAGES,
    content_security_policy,
    page_assets,
    parked_export,
    site_mode,
)

DEV_HOST = "anonymize-dev.james-consulting-llc.workers.dev"
DEV_DIRECTIVES = {directive.strip() for directive in DEV_ROBOTS_TAG.split(",")}

# Bot Fight Mode adds this script to HTML on the public domains. Only RAY (one request ID, used twice)
# and TIME vary. If Cloudflare changes the script, this check fails: review the new one, then update it.
INJECTED_SCRIPT = (
    '<script>(function(){function c(){var b=a.contentDocument||(a.contentWindow&&a.contentWindow.document'
    ');if(b){var d=b.createElement(\'script\');d.innerHTML="window.__CF$cv$params={r:\'RAY\',t:\'TIME\'};var l='
    'window.parent.location,o;try{o=new URL(l.origin).origin}catch(e){try{o=new URL(new URL(l.href).origi'
    "n).origin}catch(e){o=''}}var u='/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray=RAY',a=document."
    "createElement('script');a.src=o?new URL(u,o).href:u;document.getElementsByTagName('head')[0].appendC"
    'hild(a);";b.getElementsByTagName(\'head\')[0].appendChild(d)}}if(document.body){var a=document.createE'
    "lement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.sty"
    "le.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.re"
    "adyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{va"
    "r e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'"
    '!==document.readyState&&(document.onreadystatechange=e,c())}}}})();</script>'
)
INJECTED = re.compile(
    re.escape(INJECTED_SCRIPT)
    .replace("RAY", "(?P<ray>[0-9a-f]{16})", 1)
    .replace("RAY", "(?P=ray)", 1)
    .replace("TIME", "[A-Za-z0-9+/]{8,24}={0,2}", 1)
    .encode()
    + rb"(?=</body></html>\s*\Z)"
)


def export_probes(out, mode):
    if mode == "parked":
        _, csp = parked_export()
        probes = [("/", "index.html", 200), ("/index.html", "index.html", 200),
                  ("/robots.txt", "robots.txt", 200)]
        for route in ["/manual", "/manual/getting-started", "/privacy", "/es",
                      "/privacy.html", "/_next/static/app.js", "/__ci_missing_route"]:
            probes.append((route, "404.html", 404))
        return probes, csp
    if mode not in {"full", "dev"}:
        raise ValueError("Unknown export mode")
    hashes = set()
    for html in out.rglob("*.html"):
        hashes.update(page_assets(out, html).hashes)
    expected_csp = content_security_policy(hashes)
    probes = [(route, file, 200) for route, file in PAGES.items()]
    manual = [out / "manual.html", *sorted((out / "manual").glob("*.html"))]
    for file in manual:
        if file.is_file():
            path = file.relative_to(out).as_posix()
            probes.append(("/" + path.removesuffix(".html"), path, 200))
    chunks = sorted(page_assets(out, out / "index.html").chunks)
    for suffix in [".js", ".css"]:
        chunk = next((path for path in chunks if path.endswith(suffix)), None)
        if not chunk:
            raise ValueError("Homepage must reference exported JS and CSS")
        probes.append((chunk, chunk[1:], 200))
    robots = out / "robots.txt"
    if mode == "dev":
        if not robots.is_file() or robots.read_bytes() != DEV_ROBOTS:
            raise ValueError("Dev export must contain the development robots.txt")
        probes.append(("/robots.txt", "robots.txt", 200))
    elif robots.is_file():
        if robots.read_bytes() == DEV_ROBOTS:
            raise ValueError("Production export must not contain the development robots.txt")
        probes.append(("/robots.txt", "robots.txt", 200))
    else:
        probes.append(("/robots.txt", "404.html", 404))
    probes.append(("/__ci_missing_route", "404.html", 404))
    return probes, expected_csp


def robots_tag_allowed(value, mode, hostname):
    if mode == "parked":
        return value == "noindex"
    directives = set() if value is None else {directive.strip().lower() for directive in value.split(",")}
    if mode == "dev":
        # Cloudflare replaces our header with its own noindex on Version and Preview URLs.
        replaced = hostname.endswith(".workers.dev") and hostname != DEV_HOST and directives == {"noindex"}
        return replaced or directives == DEV_DIRECTIVES
    # A production release sends none; only Cloudflare's noindex on a workers.dev Version URL.
    return directives <= ({"noindex"} if hostname.endswith(".workers.dev") else set())


def smoke(origin, out, sha, mode="dev"):
    url = urlsplit(origin)
    if url.scheme == "https":
        connection = http.client.HTTPSConnection
    elif url.scheme == "http" and url.hostname == "127.0.0.1":
        connection = http.client.HTTPConnection
    else:
        raise ValueError("Expected HTTPS or a loopback Worker")
    probes, expected_csp = export_probes(out, mode)
    for route, file, status in probes:
        client = connection(url.hostname, url.port, timeout=8)
        try:
            headers = {
                # Cloudflare challenges unidentified requests from hosted runners on the public domains.
                "User-Agent": "anonymize-site-smoke/1.0",
                "Accept": "text/html" if file.endswith(".html") else "*/*",
            }
            if file.endswith(".html"):
                headers["Sec-Fetch-Mode"] = "navigate"
            client.request("GET", route, headers=headers)
            response = client.getresponse()
            expected = (out / file).read_bytes()
            body = response.read(len(expected) + 4096)
            if mode != "parked" and file.endswith(".html") and not url.hostname.endswith((".workers.dev", "127.0.0.1")):
                body = INJECTED.sub(b"", body, count=1)
            if response.status != status:
                raise ValueError(f"Unexpected status at {route} (HTTP {response.status})")
            # Checked before the content: every build's pages differ, so an older version would only look like changed content.
            revision = response.getheader("X-Site-Revision")
            if revision != sha:
                raise ValueError(f"Expected revision {sha} at {route}, got {revision}")
            if body != expected:
                raise ValueError(f"Unexpected content at {route} (HTTP {response.status})")
            if response.getheader("X-Content-Type-Options") != "nosniff":
                raise ValueError(f"Missing host security policy at {route}")
            if not robots_tag_allowed(response.getheader("X-Robots-Tag"), mode, url.hostname):
                raise ValueError({"parked": f"Missing noindex at {route}",
                                  "dev": f"Missing or changed development X-Robots-Tag at {route}",
                                  }.get(mode, f"Unexpected production X-Robots-Tag at {route}"))
            if file.endswith(".html") and response.getheader("Content-Security-Policy") != expected_csp:
                raise ValueError(f"Missing, duplicate or incorrect build CSP at {route}")
        finally:
            client.close()


def wait_until_served(origin, out, sha, seconds=120, *, mode="dev"):
    """Cloudflare locations can keep serving the previous version for a while after a deploy."""
    deadline = time.monotonic() + seconds
    while True:
        try:
            return smoke(origin, out, sha, mode)
        except (OSError, http.client.HTTPException, ValueError) as error:
            if time.monotonic() >= deadline:
                raise
            print(f"Not ready: {error}", flush=True)
            time.sleep(3)


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5):
        sys.exit("Usage: smoke.py ORIGIN OUT SHA [dev|full|parked]")
    mode = sys.argv[4] if len(sys.argv) == 5 else "dev"
    try:
        if os.environ.get("GITHUB_ACTIONS") == "true" and mode != site_mode(
                os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"]):
            raise ValueError("Smoke mode does not match the release target")
        wait_until_served(sys.argv[1], Path(sys.argv[2]), sys.argv[3], mode=mode)
    except (OSError, http.client.HTTPException, ValueError) as error:
        sys.exit(f"Worker smoke failed: {error}")
    print(f"Verified {mode} export, routing, revision and security headers.")
