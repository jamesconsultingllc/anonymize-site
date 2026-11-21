"""Check Workers asset routing and bytes without executing the site or following redirects."""

import http.client
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit

from assets import PAGES, page_assets


def smoke(origin, out, sha):
    url = urlsplit(origin)
    if url.scheme == "https":
        connection = http.client.HTTPSConnection
    elif url.scheme == "http" and url.hostname == "127.0.0.1":
        connection = http.client.HTTPConnection
    else:
        raise ValueError("Expected HTTPS or a loopback Worker")
    probes = [(route, file, 200) for route, file in PAGES.items()]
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
            headers = {"Accept": "text/html" if file.endswith(".html") else "*/*"}
            if file.endswith(".html"):
                headers["Sec-Fetch-Mode"] = "navigate"
            client.request("GET", route, headers=headers)
            response = client.getresponse()
            expected = (out / file).read_bytes()
            if response.status != status or response.read(len(expected) + 1) != expected:
                raise ValueError(f"Unexpected status or content at {route} (HTTP {response.status})")
            if response.getheader("X-Site-Revision") != sha or response.getheader("X-Content-Type-Options") != "nosniff":
                raise ValueError(f"Missing revision or host security policy at {route}")
        finally:
            client.close()


if __name__ == "__main__":
    for attempt in range(8):
        try:
            smoke(sys.argv[1], Path(sys.argv[2]), sys.argv[3])
            print("Home, privacy, JS, CSS and 404 match the checked export and revision.")
            break
        except (OSError, http.client.HTTPException, ValueError) as error:
            if attempt == 7:
                sys.exit(f"Worker smoke failed: {error}")
            time.sleep(2)
