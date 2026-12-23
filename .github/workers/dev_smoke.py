"""Start an isolated loopback Worker and smoke-test its assigned port."""

import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from smoke import smoke


def wait_for_origin(log_path, worker, timeout=30):
    deadline = time.monotonic() + timeout
    while True:
        log = log_path.read_text(errors="replace")
        match = re.search(r"http://127\.0\.0\.1:([1-9][0-9]{0,4})\b", log)
        if match and int(match.group(1)) <= 65535:
            return match.group(0)
        if worker.poll() is not None:
            raise RuntimeError(f"Local Worker exited with status {worker.returncode} before its listener was ready")
        if time.monotonic() >= deadline:
            raise RuntimeError("Timed out waiting for the local Worker")
        time.sleep(0.1)


def main(out, sha, mode):
    config = "wrangler.parked.json" if mode == "parked" else "wrangler.json"
    with tempfile.TemporaryDirectory() as temp:
        log_path = Path(temp) / "wrangler.log"
        with log_path.open("ab") as log:
            worker = subprocess.Popen(
                ["node", ".github/workers/node_modules/wrangler/wrangler-dist/cli.js", "dev", "--local",
                 "--config", config, "--ip", "127.0.0.1", "--port", "0",
                 "--inspector-port", "0", "--persist-to", str(Path(temp) / "state")],
                stdout=log, stderr=subprocess.STDOUT,
            )
            try:
                origin = wait_for_origin(log_path, worker)
                smoke(origin, out, sha, mode)
                print(f"Verified local {mode} export, routing, revision and security headers.")
            except Exception:
                print(log_path.read_text(errors="replace")[-4000:], file=sys.stderr)
                raise
            finally:
                worker.terminate()
                try:
                    worker.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    worker.kill()
                    worker.wait()


if __name__ == "__main__":
    main(Path(sys.argv[1]), sys.argv[2], sys.argv[3] if len(sys.argv) == 4 else "full")
