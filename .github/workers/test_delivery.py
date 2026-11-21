import hashlib
import subprocess
import tempfile
import unittest
from base64 import b64encode
from pathlib import Path
from unittest.mock import Mock, patch

from assets import content_security_policy, page_assets, prepare
from dev_smoke import wait_for_origin
from release import github_tip, mutate, preview_name, release_record, run_wrangler, upload_args
from smoke import smoke


SHA = "a" * 40
VERSION = "12345678-1234-4123-a123-123456789abc"
DOMAIN = "james-consulting-llc.workers.dev"


class LocalWorkerTests(unittest.TestCase):
    def test_discovers_the_actual_loopback_port(self):
        with tempfile.TemporaryDirectory() as temp:
            log = Path(temp) / "wrangler.log"
            log.write_text("Ready on http://127.0.0.1:49152\n")
            self.assertEqual(wait_for_origin(log, Mock(), timeout=0.1), "http://127.0.0.1:49152")

    def test_rejects_missing_or_non_loopback_listener(self):
        for line in ["Ready on http://0.0.0.0:8787\n", "Ready on http://127.0.0.1:0\n"]:
            with self.subTest(line=line), tempfile.TemporaryDirectory() as temp:
                log = Path(temp) / "wrangler.log"
                log.write_text(line)
                with self.assertRaises(RuntimeError):
                    wait_for_origin(log, Mock(poll=Mock(return_value=1)), timeout=0.1)


class RoutingTests(unittest.TestCase):
    def test_develop_and_feature_branches_preview_while_only_main_stages_production(self):
        self.assertEqual(upload_args("push", "refs/heads/develop")[:3], ["preview", "--name", "develop"])
        self.assertEqual(upload_args("push", "refs/heads/main"), ["versions", "upload"])
        feature_ref = "refs/heads/feature/login"
        self.assertEqual(upload_args("push", feature_ref), ["preview", "--name", preview_name(feature_ref)])
        for ref in ["refs/tags/main", "refs/pull/42/merge", ""]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                upload_args("push", ref)
        for event in ["pull_request", "workflow_dispatch", "workflow_run"]:
            for ref in ["refs/heads/main", feature_ref]:
                with self.subTest(event=event, ref=ref), self.assertRaises(ValueError):
                    upload_args(event, ref)

    def test_preview_name_is_safe_bounded_and_collision_resistant(self):
        name = preview_name("refs/heads/Feature/Review_123")
        self.assertRegex(name, r"^feature-[a-z0-9-]+-[a-f0-9]{12}$")
        self.assertLessEqual(len(f"{name}-anonymize"), 63)
        long_name = preview_name(f"refs/heads/{'a' * 255}")
        self.assertLessEqual(len(f"{long_name}-anonymize"), 63)
        self.assertNotEqual(preview_name("refs/heads/feature/foo"),
                            preview_name("refs/heads/feature-foo"))
        for ref in ["refs/tags/feature/foo", "refs/heads/develop", "refs/heads/main", "refs/heads/"]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                preview_name(ref)

    def test_feature_preview_record_returns_immutable_deployment_url(self):
        ref = "refs/heads/feature/login"
        preview_url = f"https://{preview_name(ref)}-anonymize.{DOMAIN}"
        deployment_url = f"https://dcb66c36-anonymize.{DOMAIN}"
        record = {"type": "preview", "worker_name": "anonymize",
                  "preview_name": preview_name(ref), "preview_urls": [preview_url],
                  "deployment_urls": [deployment_url]}
        self.assertEqual(release_record(ref, [record]), (deployment_url, ""))
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "deployment_urls": [preview_url]}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "preview_name": "another-branch"}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "preview_name": "develop"}])

    def test_preview_command_requests_structured_output(self):
        with patch("release.subprocess.run") as run:
            run_wrangler(["preview", "--name", "feature-login"])
        command = run.call_args.args[0]
        self.assertIn("--json", command)
        self.assertEqual(command[1:4], ["preview", "--name", "feature-login"])

    def test_smoke_uses_immutable_deploy_not_the_branch_or_worker_alias(self):
        url = f"https://12345678-anonymize.{DOMAIN}"
        prod = {"type": "version-upload", "worker_name": "anonymize", "version_id": VERSION, "preview_url": url}
        self.assertEqual(release_record("refs/heads/main", [prod]), (url, VERSION))
        alias = f"https://develop-anonymize.{DOMAIN}"
        preview = {"type": "preview", "preview_name": "develop", "worker_name": "anonymize",
                   "deployment_urls": [url], "preview_urls": [alias]}
        self.assertEqual(release_record("refs/heads/develop", [preview]), (url, ""))
        for patch in [{"deployment_urls": []}, {"deployment_urls": [alias]}, {"worker_name": "other"},
                      {"deployment_urls": ["https://example.invalid"]}]:
            with self.assertRaises(ValueError):
                release_record("refs/heads/develop", [{**preview, **patch}])
        with self.assertRaises(ValueError):
            release_record("refs/heads/main", [preview])

    def test_dashboard_managed_custom_domain_uses_returned_deployment_not_alias(self):
        url = "https://4f16cc59-develop.anonymizedesktop.com"
        alias = "https://develop.anonymizedesktop.com"
        preview = {"type": "preview", "preview_name": "develop", "worker_name": "anonymize",
                   "deployment_urls": [url], "preview_urls": [alias]}
        self.assertEqual(release_record("refs/heads/develop", [preview]), (url, ""))
        with self.assertRaises(ValueError):
            release_record("refs/heads/develop", [{**preview, "deployment_urls": [alias]}])

    def test_stale_or_unverifiable_tip_never_calls_wrangler(self):
        for action, ref in [("upload", "refs/heads/develop"), ("upload", "refs/heads/main"),
                            ("promote", "refs/heads/main")]:
            for tip in ["b" * 40, "", "null", subprocess.TimeoutExpired("gh", 15)]:
                read = Mock(side_effect=[tip])
                write = Mock()
                with self.subTest(action=action, ref=ref, tip=tip), self.assertRaises((ValueError, subprocess.TimeoutExpired)):
                    mutate(action, "push", ref, SHA, VERSION, read, write)
                read.assert_called_once_with(ref)
                write.assert_not_called()

    def test_main_must_still_be_current_after_the_version_smoke(self):
        read = Mock(side_effect=[SHA, "b" * 40])
        write = Mock()
        mutate("upload", "push", "refs/heads/main", SHA, None, read, write)
        with self.assertRaises(ValueError):
            mutate("promote", "push", "refs/heads/main", SHA, VERSION, read, write)
        write.assert_called_once_with(["versions", "upload"])
        mutate("promote", "push", "refs/heads/main", SHA, VERSION, lambda _: SHA, write)
        self.assertIn(f"{VERSION}@100%", write.call_args.args[0])

    def test_matching_tip_does_not_authorize_preview_promotion(self):
        write = Mock()
        with self.assertRaises(ValueError):
            mutate("promote", "push", "refs/heads/develop", SHA, VERSION, lambda _: SHA, write)
        with self.assertRaises(ValueError):
            mutate("promote", "push", "refs/heads/feature/login", SHA, VERSION, lambda _: SHA, write)
        write.assert_not_called()

    def test_github_tip_encodes_reserved_characters_and_preserves_ref_slashes(self):
        with patch("release.subprocess.check_output", return_value=SHA) as check, \
                patch.dict("release.os.environ", {"GITHUB_REPOSITORY": "jamesconsultingllc/anonymize-site"}):
            self.assertEqual(github_tip("refs/heads/feature/#123"), SHA)
        command = check.call_args.args[0]
        self.assertEqual(command[4], "repos/jamesconsultingllc/anonymize-site/git/ref/heads/feature/%23123")


class ExportTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.out = Path(temp.name)
        static = self.out / "_next" / "static"
        static.mkdir(parents=True)
        (static / "app.js").write_text("/* synthetic chunk */")
        (static / "app.css").write_text("body {}")
        html = ('<html lang="en"><link rel="stylesheet" href="/_next/static/app.css">'
                '<script src="/_next/static/app.js"></script><script>void 0</script></html>')
        for name in ["index.html", "privacy.html", "404.html"]:
            (self.out / name).write_text(html.replace("<html", f'<html data-page="{name}"'))

    def test_prepares_security_headers_for_exact_export(self):
        prepare(self.out, SHA)
        headers = (self.out / "_headers").read_text()
        digest = b64encode(hashlib.sha256(b"void 0").digest()).decode()
        self.assertIn(f"script-src 'self' 'sha256-{digest}'", headers)
        self.assertIn(f"X-Site-Revision: {SHA}", headers)
        self.assertIn("frame-ancestors 'none'", headers)
        self.assertNotIn("'unsafe-eval'", headers)
        prepare(self.out, SHA, verify=True)
        with self.assertRaises(ValueError):
            prepare(self.out, "b" * 40, verify=True)

    def test_missing_chunk_fails_before_publication(self):
        (self.out / "_next/static/app.js").unlink()
        with self.assertRaisesRegex(ValueError, "Missing or non-local script/stylesheet"):
            prepare(self.out, SHA)

    def test_manual_dynamic_segment_payload_is_allowed_and_verified(self):
        payload = self.out / "manual" / "getting-started" / "__next.manual" / "$d$slug" / "__PAGE__.txt"
        payload.parent.mkdir(parents=True)
        payload.write_text("synthetic Next route payload")
        flat = self.out / "manual" / "getting-started" / "__next.manual.$d$slug.__PAGE__.txt"
        flat.write_text("synthetic Linux Next route payload")
        prepare(self.out, SHA)
        prepare(self.out, SHA, verify=True)

    def test_many_manual_pages_use_bounded_page_specific_script_hashes(self):
        manual = self.out / "manual"
        manual.mkdir()
        for index in range(12):
            scripts = "".join(f"<script>void {index * 4 + offset + 1}</script>" for offset in range(4))
            (manual / f"chapter-{index}.html").write_text(f"<html>{scripts}</html>")
        prepare(self.out, SHA)
        headers = (self.out / "_headers").read_text()
        self.assertTrue(all(len(line) <= 2000 for line in headers.splitlines()))
        policy = headers.split("\n/manual/chapter-0\n")[1].split("\n\n")[0]
        digest = b64encode(hashlib.sha256(b"void 1").digest()).decode()
        other = b64encode(hashlib.sha256(b"void 5").digest()).decode()
        self.assertIn("! Content-Security-Policy", policy)
        self.assertIn(f"'sha256-{digest}'", policy)
        self.assertNotIn(f"'sha256-{other}'", policy)
        self.assertNotIn(f"'sha256-{digest}'", headers.split("\n\n")[0])
        self.assertIn("\n/manual/chapter-0.html\n", headers)
        self.assertIn("\n/manual/chapter-0/\n", headers)
        prepare(self.out, SHA, verify=True)

    def test_dynamic_segment_exception_does_not_allow_other_paths_or_server_code(self):
        for path in ["$d$slug/payload.txt", "manual/getting-started/$d$slug/payload.txt",
                     "manual/getting-started/__next.manual/$d$other/payload.txt",
                     "__next.manual.$d$slug.__PAGE__.txt",
                     "manual/getting-started/__next.manual.$d$other.__PAGE__.txt",
                     "manual/getting-started/__next.manual/$d$slug/server.js"]:
            with self.subTest(path=path):
                file = self.out / path
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text("synthetic")
                with self.assertRaises(ValueError):
                    prepare(self.out, SHA)
                file.unlink()
                parent = file.parent
                while parent != self.out and not any(parent.iterdir()):
                    parent.rmdir()
                    parent = parent.parent

    def test_missing_required_page_fails_before_publication(self):
        (self.out / "privacy.html").unlink()
        with self.assertRaisesRegex(ValueError, r"Missing exported page: privacy\.html"):
            prepare(self.out, SHA)

    def test_artifact_cannot_supply_host_policy_or_server_code(self):
        for name in ["_headers", "_redirects", ".assetsignore", ".env", "wrangler.json", "_worker.js"]:
            with self.subTest(name=name):
                file = self.out / name
                file.write_text("synthetic")
                with self.assertRaises(ValueError):
                    prepare(self.out, SHA)
                file.unlink()

    def test_smoke_rejects_rewritten_or_stale_pages_even_when_status_is_ok(self):
        body = (self.out / "index.html").read_bytes()
        with patch("smoke.http.client.HTTPSConnection") as connect:
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = b"other release"
            with self.assertRaisesRegex(ValueError, "content"):
                smoke("https://site.test", self.out, SHA)
            response.read.return_value = body
            response.getheader.return_value = "b" * 40
            with self.assertRaisesRegex(ValueError, "revision"):
                smoke("https://site.test", self.out, SHA)

    def test_smoke_uses_navigation_requests_for_html_pages(self):
        requests = []
        out = self.out
        (out / "manual").mkdir()
        (out / "manual.html").write_bytes((out / "index.html").read_bytes())
        (out / "manual" / "getting-started.html").write_bytes((out / "privacy.html").read_bytes())

        class Response:
            def __init__(self, path):
                filename = {
                    "/": "index.html",
                    "/privacy": "privacy.html",
                    "/__ci_missing_route": "404.html",
                }.get(path, path.removeprefix("/") if Path(path).suffix else f"{path.removeprefix('/')}.html")
                self.status = 404 if path == "/__ci_missing_route" else 200
                self.body = (out / filename).read_bytes()
                self.csp = content_security_policy(page_assets(out, out / filename).hashes) if filename.endswith(".html") else None

            def read(self, size):
                return self.body[:size]

            def getheader(self, name):
                return {
                    "X-Site-Revision": SHA,
                    "X-Content-Type-Options": "nosniff",
                    "Content-Security-Policy": self.csp,
                }.get(name)

        class Connection:
            def __init__(self, *args, **kwargs):
                pass

            def request(self, method, path, headers):
                requests.append((path, headers))
                self.path = path

            def getresponse(self):
                return Response(self.path)

            def close(self):
                pass

        with patch("smoke.http.client.HTTPSConnection", side_effect=Connection):
            smoke("https://site.test", self.out, SHA)

        for path in ["/", "/privacy", "/manual", "/manual/getting-started", "/__ci_missing_route"]:
            with self.subTest(path=path):
                headers = next(headers for requested, headers in requests if requested == path)
                self.assertEqual(headers["Sec-Fetch-Mode"], "navigate")
