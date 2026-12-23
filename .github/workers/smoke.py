"""Check Workers asset routing and bytes without executing the site or following redirects."""

import http.client
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit

from assets import PAGES, content_security_policy, page_assets, parked_export
from release import (
    DOMAIN,
    PREVIEW_WORKER,
    REPOSITORY,
    preview_name,
    pull_context,
    release_record,
    wrangler_records,
)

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
    if mode != "full":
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
    probes.append(("/__ci_missing_route", "404.html", 404))
    return probes, expected_csp


class AccessError(RuntimeError):
    """A failed Access gate must stop the release, not wait for propagation."""


def protected_origins(target):
    """Derive exact origins from the event and Wrangler, never a caller-supplied URL."""
    event = os.environ["GITHUB_EVENT_NAME"]
    ref = os.environ["GITHUB_REF"]
    if os.environ["GITHUB_REPOSITORY"] != REPOSITORY:
        raise AccessError("Unexpected repository for Access check")
    number = None
    if event == "pull_request":
        payload = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
        context = pull_context(payload["pull_request"], REPOSITORY)
        number = context["number"]
        if not context["trusted"] or ref != f"refs/pull/{number}/merge":
            raise AccessError("Cannot check an untrusted pull request")
        ref = context["ref"]
    elif event != "push" or ref == "refs/heads/main":
        raise AccessError("Only dev and Preview releases use Access")
    develop = event == "push" and ref == "refs/heads/develop"
    if target == "--access-develop" and develop:
        return ("https://develop.anonymizedesktop.com", f"https://{PREVIEW_WORKER}.{DOMAIN}")
    if target != "--access-staged":
        raise AccessError("Unexpected Access check target")
    url, _ = release_record(ref, wrangler_records(), event, number)
    if develop:
        return (url,)
    return url, f"https://{preview_name(ref, number)}-{PREVIEW_WORKER}.{DOMAIN}"


def access_headers():
    client_id = os.environ.get("CF_ACCESS_CLIENT_ID", "")
    secret = os.environ.get("CF_ACCESS_CLIENT_SECRET", "")
    if not all(re.fullmatch(r"[!-~]+", value) for value in (client_id, secret)):
        raise AccessError("Set both CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET in the GitHub environment")
    return {"CF-Access-Client-Id": client_id, "CF-Access-Client-Secret": secret}


def require_access(host):
    client = http.client.HTTPSConnection(host, timeout=8)
    try:
        client.request("GET", "/", headers={"User-Agent": "anonymize-site-smoke/1.0", "Accept": "text/html"})
        response = client.getresponse()
        if response.status in (401, 403):
            return
        if response.status in (301, 302, 303, 307, 308) and re.fullmatch(
                r"https://[a-z0-9-]+\.cloudflareaccess\.com/cdn-cgi/access/login/[^ \r\n]*",
                response.getheader("Location") or ""):
            return
        raise AccessError(f"Expected Cloudflare Access refusal without credentials (HTTP {response.status})")
    finally:
        client.close()


def smoke(origin, out, sha, mode="full", access_target=None):
    if access_target:
        if origin not in protected_origins(access_target):
            raise AccessError("Refusing to send Access credentials to an unexpected origin")
        credentials = access_headers()
        require_access(urlsplit(origin).hostname)
    else:
        credentials = {}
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
                **credentials,
            }
            if file.endswith(".html"):
                headers["Sec-Fetch-Mode"] = "navigate"
            client.request("GET", route, headers=headers)
            response = client.getresponse()
            if access_target and 300 <= response.status < 400:
                raise AccessError("Access-authenticated request unexpectedly redirected")
            expected = (out / file).read_bytes()
            body = response.read(len(expected) + 4096)
            if mode == "full" and file.endswith(".html") and not url.hostname.endswith((".workers.dev", "127.0.0.1")):
                body = INJECTED.sub(b"", body, count=1)
            if response.status != status:
                raise ValueError(f"Unexpected status at {route} (HTTP {response.status})")
            # Checked before the content: every build's pages differ, so an older version would only look like changed content.
            revision = response.getheader("X-Site-Revision")
            if revision != sha:
                if access_target:
                    raise ValueError("Protected origin is not serving the expected revision")
                raise ValueError(f"Expected revision {sha} at {route}, got {revision}")
            if body != expected:
                raise ValueError(f"Unexpected content at {route} (HTTP {response.status})")
            if response.getheader("X-Content-Type-Options") != "nosniff":
                raise ValueError(f"Missing host security policy at {route}")
            if mode == "parked" and response.getheader("X-Robots-Tag") != "noindex":
                raise ValueError(f"Missing noindex at {route}")
            if file.endswith(".html") and response.getheader("Content-Security-Policy") != expected_csp:
                raise ValueError(f"Missing, duplicate or incorrect build CSP at {route}")
        finally:
            client.close()


def wait_until_served(origin, out, sha, seconds=120, *, mode="full", access_target=None):
    """Cloudflare locations can keep serving the previous version for a while after a deploy."""
    deadline = time.monotonic() + seconds
    while True:
        try:
            return smoke(origin, out, sha, mode, access_target)
        except (OSError, http.client.HTTPException, ValueError) as error:
            # Network exceptions and response headers can contain reflected credentials.
            if access_target:
                if time.monotonic() >= deadline:
                    raise AccessError("Protected Worker did not serve the expected export in time") from None
                print("Protected Worker not ready", flush=True)
            elif time.monotonic() >= deadline:
                raise
            else:
                print(f"Not ready: {error}", flush=True)
            time.sleep(3)


if __name__ == "__main__":
    mode = sys.argv[4] if len(sys.argv) == 5 else "full"
    try:
        target = sys.argv[1]
        if target in {"--access-staged", "--access-develop"}:
            for origin in protected_origins(target):
                wait_until_served(origin, Path(sys.argv[2]), sys.argv[3], access_target=target)
        else:
            wait_until_served(target, Path(sys.argv[2]), sys.argv[3], mode=mode)
    except (AccessError, OSError, http.client.HTTPException, ValueError) as error:
        sys.exit(f"Worker smoke failed: {error}")
    print(f"Verified {mode} export, routing, revision and security headers.")
