import hashlib
import json
import subprocess
import tempfile
import unittest
from base64 import b64encode
from pathlib import Path
from unittest.mock import Mock, patch

from assets import content_security_policy, page_assets, prepare
from dev_smoke import wait_for_origin
from release import (
    cleanup_args,
    cleanup_preview,
    delete_preview,
    github_pull_requests,
    github_tip,
    github_tip_if_present,
    mutate,
    preview_name,
    release_record,
    run_wrangler,
    upload_args,
)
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

    def test_cleanup_targets_only_the_sanitized_feature_preview(self):
        ref = "refs/heads/feature/login"
        self.assertEqual(
            cleanup_args(ref),
            ["preview", "delete", "--name", preview_name(ref), "--skip-confirmation"],
        )
        for ref in ["refs/heads/develop", "refs/heads/main", "refs/tags/feature/login"]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                cleanup_args(ref)

    def test_merged_same_repository_pr_cleans_only_when_branch_is_unchanged(self):
        ref = "refs/heads/feature/login"
        pull = {
            "merged": True,
            "base": {"ref": "develop"},
            "head": {"ref": "feature/login", "sha": SHA,
                     "repo": {"full_name": "jamesconsultingllc/anonymize-site"}},
        }
        write = Mock()
        cleaned = cleanup_preview(
            {"action": "closed", "pull_request": pull},
            "pull_request",
            "jamesconsultingllc/anonymize-site",
            read_tip=lambda branch: SHA,
            pull_requests=lambda branch, state: [],
            write=write,
        )
        self.assertTrue(cleaned)
        write.assert_called_once_with(cleanup_args(ref))

        for tip, open_prs in [("b" * 40, []), (SHA, [{"number": 8}])]:
            with self.subTest(tip=tip, open_prs=open_prs):
                write = Mock()
                cleaned = cleanup_preview(
                    {"action": "closed", "pull_request": pull},
                    "pull_request",
                    "jamesconsultingllc/anonymize-site",
                    read_tip=lambda branch, tip=tip: tip,
                    pull_requests=lambda branch, state, open_prs=open_prs: (
                        open_prs if state == "open" else []
                    ),
                    write=write,
                )
                self.assertFalse(cleaned)
                write.assert_not_called()

        write = Mock()
        self.assertTrue(cleanup_preview(
            {"action": "closed", "pull_request": pull},
            "pull_request",
            "jamesconsultingllc/anonymize-site",
            read_tip=lambda branch: None,
            pull_requests=lambda branch, state: [],
            write=write,
        ))
        write.assert_called_once_with(cleanup_args(ref))

    def test_cleanup_rejects_unmerged_fork_wrong_base_and_other_events(self):
        pull = {
            "merged": True,
            "base": {"ref": "develop"},
            "head": {"ref": "feature/login", "sha": SHA,
                     "repo": {"full_name": "jamesconsultingllc/anonymize-site"}},
        }
        invalid = [
            ("pull_request", {"action": "closed", "pull_request": {**pull, "merged": False}},
             "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "closed", "pull_request": {
                **pull, "head": {**pull["head"], "repo": {"full_name": "contributor/anonymize-site"}}
            }}, "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "closed", "pull_request": {
                **pull, "head": {**pull["head"], "ref": "develop"}
            }}, "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "closed", "pull_request": {
                **pull, "head": {**pull["head"], "ref": "main"}
            }}, "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "closed", "pull_request": {
                **pull, "base": {"ref": "feature/login"}
            }}, "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "synchronize", "pull_request": pull},
             "jamesconsultingllc/anonymize-site"),
            ("pull_request", {"action": "closed", "pull_request": pull},
             "contributor/anonymize-site"),
        ]
        for event_name, event, repository in invalid:
            with self.subTest(event_name=event_name, event=event, repository=repository), \
                    self.assertRaises(ValueError):
                cleanup_preview(event, event_name, repository, read_tip=Mock(),
                                pull_requests=Mock(), write=Mock())

    def test_cleanup_lookup_failures_do_not_delete_a_preview(self):
        pull = {
            "merged": True, "base": {"ref": "develop"},
            "head": {"ref": "feature/login", "sha": SHA,
                     "repo": {"full_name": "jamesconsultingllc/anonymize-site"}},
        }
        for read_tip, pull_requests in [
            (Mock(side_effect=subprocess.TimeoutExpired("gh", 15)), Mock(return_value=[])),
            (Mock(return_value=SHA), Mock(side_effect=subprocess.CalledProcessError(1, "gh"))),
        ]:
            write = Mock()
            with self.subTest(read_tip=read_tip, pull_requests=pull_requests), \
                    self.assertRaises((subprocess.TimeoutExpired, subprocess.CalledProcessError)):
                cleanup_preview({"action": "closed", "pull_request": pull}, "pull_request",
                                "jamesconsultingllc/anonymize-site", read_tip, pull_requests, write)
            write.assert_not_called()

    def test_preview_deletion_only_treats_the_specific_not_found_as_clean(self):
        args = cleanup_args("refs/heads/feature/login")
        cases = [
            (404, {"success": False, "errors": [{"code": 10025, "message": "Preview not found"}]}, False, False),
            (200, {"success": True, "result": {}}, True, False),
            (404, {"success": False, "errors": [{"code": 10000}]}, False, True),
            (403, {"success": False, "errors": [{"code": 10025}]}, False, True),
            (500, {"success": False, "errors": []}, False, True),
        ]
        for status, payload, should_delete, should_raise in cases:
            with self.subTest(status=status, payload=payload), \
                    patch("release.http.client.HTTPSConnection") as connect, \
                    patch("release.run_wrangler") as run, \
                    patch.dict("release.os.environ", {
                        "CLOUDFLARE_ACCOUNT_ID": "synthetic-account",
                        "CLOUDFLARE_API_TOKEN": "synthetic-token",
                    }):
                response = connect.return_value.getresponse.return_value
                response.status = status
                response.read.return_value = json.dumps(payload).encode()
                if should_raise:
                    with self.assertRaises(RuntimeError):
                        delete_preview(args)
                else:
                    delete_preview(args)
                self.assertEqual(run.call_count, int(should_delete))
                connect.return_value.close.assert_called_once()

        with patch("release.http.client.HTTPSConnection") as connect, \
                patch("release.run_wrangler") as run, \
                patch.dict("release.os.environ", {
                    "CLOUDFLARE_ACCOUNT_ID": "synthetic-account",
                    "CLOUDFLARE_API_TOKEN": "synthetic-token",
                }):
            connect.return_value.request.side_effect = TimeoutError("synthetic timeout")
            with self.assertRaises(TimeoutError):
                delete_preview(args)
            run.assert_not_called()
            connect.return_value.close.assert_called_once()

    def test_manual_cleanup_requires_the_matching_merged_pr_and_branch(self):
        ref = "refs/heads/feature/login"
        pull = {
            "number": 7,
            "merged_at": "2026-11-21T18:44:14Z",
            "base": {"ref": "develop"},
            "head": {"ref": "feature/login", "sha": SHA,
                     "repo": {"full_name": "jamesconsultingllc/anonymize-site"}},
        }
        write = Mock()
        self.assertTrue(cleanup_preview(
            {"inputs": {"cleanup_pr": "7", "cleanup_ref": "feature/login"}},
            "workflow_dispatch",
            "jamesconsultingllc/anonymize-site",
            read_tip=lambda branch: SHA,
            pull_requests=lambda branch, state: [pull] if state == "all" else [],
            write=write,
        ))
        write.assert_called_once_with(cleanup_args(ref))

        with self.assertRaises(ValueError):
            cleanup_preview(
                {"inputs": {"cleanup_pr": "7; echo unsafe", "cleanup_ref": "feature/login"}},
                "workflow_dispatch",
                "jamesconsultingllc/anonymize-site",
                pull_requests=Mock(),
                write=Mock(),
            )

    def test_already_merged_feature_revision_cannot_be_republished(self):
        write = Mock()
        with self.assertRaisesRegex(ValueError, "already merged"):
            mutate(
                "upload", "push", "refs/heads/feature/login", SHA, None,
                lambda _: SHA, write, lambda ref, sha: True,
            )
        write.assert_not_called()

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

    def test_preview_delete_does_not_request_upload_json_output(self):
        with patch("release.subprocess.run") as run:
            run_wrangler(["preview", "delete", "--name", "feature-login", "--skip-confirmation"])
        self.assertNotIn("--json", run.call_args.args[0])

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

    def test_cleanup_lookups_encode_reserved_branch_characters(self):
        ref = "refs/heads/feature/#123"
        refs = [{"ref": ref, "object": {"sha": SHA}}]
        with patch("release.subprocess.check_output", return_value=json.dumps(refs)) as check, \
                patch.dict("release.os.environ", {"GITHUB_REPOSITORY": "jamesconsultingllc/anonymize-site"}):
            self.assertEqual(github_tip_if_present(ref), SHA)
        self.assertEqual(
            check.call_args.args[0][4],
            "repos/jamesconsultingllc/anonymize-site/git/matching-refs/heads/feature/%23123",
        )

        with patch("release.subprocess.check_output", return_value=json.dumps([[{"number": 7}]])) as check, \
                patch.dict("release.os.environ", {"GITHUB_REPOSITORY": "jamesconsultingllc/anonymize-site"}):
            self.assertEqual(github_pull_requests(ref, "all"), [{"number": 7}])
        endpoint = check.call_args.args[0][-1]
        self.assertIn("head=jamesconsultingllc%3Afeature%2F%23123", endpoint)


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

    def test_single_csp_rule_contains_every_pages_inline_script_hashes(self):
        manual = self.out / "manual"
        manual.mkdir()
        for index in range(3):
            scripts = "".join(f"<script>void {index * 4 + offset + 1}</script>" for offset in range(4))
            (manual / f"chapter-{index}.html").write_text(f"<html>{scripts}</html>")
        prepare(self.out, SHA)
        headers = (self.out / "_headers").read_text()
        rules = [line for line in headers.splitlines() if line and not line.startswith(" ")]
        self.assertEqual(rules, ["/*"])
        self.assertEqual(headers.lower().count("content-security-policy:"), 1)
        self.assertTrue(all(len(line) <= 2000 for line in headers.splitlines()))
        for index in range(13):
            digest = b64encode(hashlib.sha256(f"void {index}".encode()).digest()).decode()
            self.assertIn(f"'sha256-{digest}'", headers)
        prepare(self.out, SHA, verify=True)

    def test_oversized_csp_fails_closed_before_publication(self):
        scripts = "".join(f"<script>void {index}</script>" for index in range(40))
        (self.out / "manual.html").write_text(f"<html>{scripts}</html>")
        with self.assertRaisesRegex(ValueError, "header line too long"):
            prepare(self.out, SHA)
        self.assertFalse((self.out / "_headers").exists())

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

    def test_smoke_rejects_duplicate_csp_headers_even_when_page_bytes_match(self):
        csp = content_security_policy(page_assets(self.out, self.out / "index.html").hashes)
        with patch("smoke.http.client.HTTPSConnection") as connect:
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = (self.out / "index.html").read_bytes()
            response.getheader.side_effect = {
                "X-Site-Revision": SHA,
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": f"{csp}, {csp}",
            }.get
            with self.assertRaisesRegex(ValueError, "duplicate or incorrect build CSP"):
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
