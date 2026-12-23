"""Check Workers asset routing and bytes without executing the site or following redirects."""

import http.client
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit

from assets import PAGES, content_security_policy, page_assets

# Bot Fight Mode adds this script to HTML on the public domains. Only the request ID and time vary.
INJECTED = re.compile(
    rb"<script>\(function\(\)\{function c\(\)\{var b=a\.contentDocument[^<]{0,600}"
    rb"window\.__CF\$cv\$params=\{r:'[0-9a-f]{16}',t:'[A-Za-z0-9+/=]{1,40}'\};[^<]{0,300}"
    rb"/cdn-cgi/challenge-platform/scripts/jsd/main\.js[^<]{0,1200}</script>(?=</body></html>\s*\Z)"
)


def smoke(origin, out, sha):
    url = urlsplit(origin)
    if url.scheme == "https":
        connection = http.client.HTTPSConnection
    elif url.scheme == "http" and url.hostname == "127.0.0.1":
        connection = http.client.HTTPConnection
    else:
        raise ValueError("Expected HTTPS or a loopback Worker")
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
            if file.endswith(".html") and not url.hostname.endswith((".workers.dev", "127.0.0.1")):
                body = INJECTED.sub(b"", body, count=1)
            if response.status != status or body != expected:
                raise ValueError(f"Unexpected status or content at {route} (HTTP {response.status})")
            if response.getheader("X-Site-Revision") != sha or response.getheader("X-Content-Type-Options") != "nosniff":
                raise ValueError(f"Missing revision or host security policy at {route}")
            if file.endswith(".html") and response.getheader("Content-Security-Policy") != expected_csp:
                raise ValueError(f"Missing, duplicate or incorrect build CSP at {route}")
        finally:
            client.close()


if __name__ == "__main__":
    for attempt in range(8):
        try:
            smoke(sys.argv[1], Path(sys.argv[2]), sys.argv[3])
            print("Home, privacy, manual, JS, CSS and 404 match the checked export, revision and single build CSP.")
            break
        except (OSError, http.client.HTTPException, ValueError) as error:
            if attempt == 7:
                sys.exit(f"Worker smoke failed: {error}")
            time.sleep(2)
