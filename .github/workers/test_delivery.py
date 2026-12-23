import hashlib
import json
import runpy
import subprocess
import tempfile
import unittest
from base64 import b64encode
from copy import deepcopy
from pathlib import Path
from unittest.mock import Mock, call, patch

from assets import (
    content_security_policy,
    page_assets,
    parked_export,
    prepare,
    site_mode,
)
from dev_smoke import wait_for_origin
from release import (
    build_plan,
    cleanup_args,
    cleanup_preview,
    delete_preview,
    github_merge_parents,
    github_pull_requests,
    github_tip,
    github_tip_if_present,
    mutate,
    preview_name,
    release_record,
    run_wrangler,
    upload_args,
)
from smoke import (
    INJECTED_SCRIPT,
    smoke,
    wait_until_served,
)

SHA = "a" * 40
VERSION = "12345678-1234-4123-a123-123456789abc"
DOMAIN = "james-consulting-llc.workers.dev"
REPOSITORY = "jamesconsultingllc/anonymize-site"
HEAD_SHA = "b" * 40
BASE_SHA = "c" * 40


class EventRoutingTests(unittest.TestCase):
    def setUp(self):
        self.pull = {
            "number": 9, "state": "open", "merged_at": None,
            "base": {"ref": "develop", "sha": BASE_SHA, "repo": {"full_name": REPOSITORY}},
            "head": {"ref": "feature/login", "sha": HEAD_SHA, "repo": {"full_name": REPOSITORY}},
        }
        self.event = {"action": "synchronize", "pull_request": self.pull,
                      "repository": {"full_name": REPOSITORY}}
        self.ref = "refs/heads/feature/login"
        self.tips = {self.ref: HEAD_SHA, "refs/heads/develop": BASE_SHA,
                     "refs/pull/9/merge": SHA}

    def plan(self, event_name="pull_request", ref="refs/pull/9/merge", event=None, pulls=None):
        return build_plan(event_name, event or self.event, REPOSITORY, ref, SHA,
                          pulls or Mock(return_value=[]))

    def publish(self, write, event=None, pull=None, read_tip=None, action="upload",
                read_merge_parents=None):
        return mutate(action, "pull_request", self.ref, SHA, VERSION,
                      read_tip or self.tips.__getitem__, write,
                      event_payload=event or self.event,
                      read_pull=Mock(return_value=pull or self.pull),
                      read_merge_parents=read_merge_parents or Mock(return_value=[BASE_SHA, HEAD_SHA]))

    def test_feature_push_skips_checks_only_when_an_open_same_repo_pr_covers_it(self):
        event = {"ref": self.ref, "repository": {"full_name": REPOSITORY}}
        variants = [
            (self.pull, False),
            ({**self.pull, "state": "closed"}, True),
            ({**self.pull, "head": {**self.pull["head"], "ref": "another-branch"}}, True),
            ({**self.pull, "head": {**self.pull["head"], "repo": {"full_name": "fork/site"}}}, True),
            ({**self.pull, "base": {**self.pull["base"], "ref": "another-base"}}, True),
        ]
        for pull, expected in variants:
            with self.subTest(pull=pull):
                plan = self.plan("push", self.ref, event, Mock(return_value=[pull]))
                self.assertEqual(plan["build"], expected)
                self.assertEqual(plan["publish"], expected)
        self.assertTrue(self.plan("push", self.ref, event)["build"])
        with self.assertRaises(subprocess.CalledProcessError):
            self.plan("push", self.ref, event,
                      Mock(side_effect=subprocess.CalledProcessError(1, "gh")))

    def test_main_and_develop_pushes_always_validate_without_a_pr_lookup(self):
        for branch in ["main", "develop"]:
            ref = f"refs/heads/{branch}"
            pulls = Mock(side_effect=AssertionError("Reserved push must not query PRs"))
            plan = self.plan("push", ref, {"ref": ref, "repository": {"full_name": REPOSITORY}}, pulls)
            self.assertTrue(plan["build"])
            self.assertTrue(plan["publish"])
            self.assertEqual(plan["ref"], ref)

    def test_pr_validates_the_merge_and_only_same_repo_heads_can_publish(self):
        plan = self.plan()
        self.assertTrue(plan["build"])
        self.assertTrue(plan["publish"])
        self.assertEqual(plan["ref"], self.ref)
        self.assertEqual(plan["preview_key"], "feature/login")
        fork = deepcopy(self.event)
        fork["pull_request"]["head"]["repo"]["full_name"] = "fork/site"
        self.assertTrue(self.plan(event=fork)["build"])
        self.assertFalse(self.plan(event=fork)["publish"])
        write = Mock()
        with self.assertRaises(ValueError):
            self.publish(write, event=fork, pull=fork["pull_request"])
        write.assert_not_called()

    def test_base_change_edit_validates_and_publishes_the_new_merge(self):
        for base in ["develop", "main"]:
            event = deepcopy(self.event)
            event["action"] = "edited"
            event["changes"] = {"base": {"ref": {"from": "main" if base == "develop" else "develop"}}}
            event["pull_request"]["base"]["ref"] = base
            with self.subTest(base=base):
                plan = self.plan(event=event)
                self.assertTrue(plan["build"])
                self.assertTrue(plan["publish"])
                tips = {self.ref: HEAD_SHA, f"refs/heads/{base}": BASE_SHA, "refs/pull/9/merge": SHA}
                write = Mock()
                self.publish(write, event=event, pull=event["pull_request"], read_tip=tips.__getitem__)
                write.assert_called_once_with(["preview", "--name", preview_name(self.ref)])
                event["pull_request"]["head"]["repo"]["full_name"] = "fork/site"
                self.assertTrue(self.plan(event=event)["build"])
                self.assertFalse(self.plan(event=event)["publish"])

    def test_metadata_only_edit_does_not_build_or_publish(self):
        for changes in [{}, {"title": {"from": "Old title"}}, {"body": {"from": "Old body"}}]:
            event = {**self.event, "action": "edited", "changes": changes}
            with self.subTest(changes=changes):
                plan = self.plan(event=event)
                self.assertFalse(plan["build"])
                self.assertFalse(plan["publish"])
                write = Mock()
                with self.assertRaises(ValueError):
                    self.publish(write, event=event)
                write.assert_not_called()

    def test_promotion_pr_preview_never_uses_main_or_the_shared_develop_preview(self):
        for branch in ["develop", "main"]:
            event = deepcopy(self.event)
            event["pull_request"]["head"]["ref"] = branch
            event["pull_request"]["base"]["ref"] = "main" if branch == "develop" else "develop"
            plan = self.plan(event=event)
            self.assertEqual(plan["preview_key"], "pr-9")
            ref = f"refs/heads/{branch}"
            self.assertEqual(upload_args("pull_request", ref, 9), ["preview", "--name", "pr-9"])
            self.assertEqual(cleanup_args(ref, 9),
                             ["preview", "delete", "--name", "pr-9", "--skip-confirmation"])
            url = f"https://12345678-anonymize-dev.{DOMAIN}"
            record = {"type": "preview", "worker_name": "anonymize-dev", "preview_name": "pr-9",
                      "deployment_id": VERSION, "deployment_urls": [url],
                      "preview_urls": [f"https://pr-9-anonymize-dev.{DOMAIN}"]}
            self.assertEqual(release_record(ref, [record], "pull_request", 9), (url, ""))
            with self.assertRaises(ValueError):
                release_record(ref, [{**record, "preview_name": branch}], "pull_request", 9)
            write = Mock()
            self.assertTrue(cleanup_preview(
                {**event, "action": "closed", "pull_request": {**event["pull_request"], "merged": True}},
                "pull_request", REPOSITORY, read_tip=Mock(side_effect=AssertionError()),
                pull_requests=Mock(side_effect=AssertionError()), write=write,
            ))
            write.assert_called_once_with(cleanup_args(ref, 9))

    def test_promotion_pr_uploads_only_its_current_merge_to_its_isolated_preview(self):
        event = deepcopy(self.event)
        event["pull_request"]["head"]["ref"] = "develop"
        event["pull_request"]["base"]["ref"] = "main"
        tips = {"refs/heads/develop": HEAD_SHA, "refs/heads/main": BASE_SHA, "refs/pull/9/merge": SHA}
        write = Mock()
        mutate("upload", "pull_request", "refs/heads/develop", SHA, VERSION,
               tips.__getitem__, write, event_payload=event,
               read_pull=Mock(return_value=event["pull_request"]),
               read_merge_parents=Mock(return_value=[BASE_SHA, HEAD_SHA]))
        write.assert_called_once_with(["preview", "--name", "pr-9"])

    def test_current_pr_publishes_its_merge_artifact_not_its_branch_head(self):
        write = Mock()
        self.publish(write)
        write.assert_called_once_with(["preview", "--name", preview_name(self.ref)])

    def test_stale_pr_base_metadata_uses_current_tested_merge_parent(self):
        event = deepcopy(self.event)
        event["pull_request"]["base"]["sha"] = "d" * 40
        current = deepcopy(event["pull_request"])
        current["base"]["sha"] = "e" * 40
        write = Mock()
        self.publish(write, event=event, pull=current)
        write.assert_called_once_with(["preview", "--name", preview_name(self.ref)])

    def test_merge_parent_lookup_must_match_tested_head_and_current_base(self):
        for parents in [[BASE_SHA, "d" * 40], ["d" * 40, HEAD_SHA]]:
            write = Mock()
            with self.subTest(parents=parents), self.assertRaises(ValueError):
                self.publish(write, read_merge_parents=Mock(return_value=parents))
            write.assert_not_called()
        write = Mock()
        with self.assertRaises(subprocess.TimeoutExpired):
            self.publish(write, read_merge_parents=Mock(side_effect=subprocess.TimeoutExpired("gh", 15)))
        write.assert_not_called()

    def test_merge_parent_api_rejects_malformed_response(self):
        commit = {"sha": SHA, "parents": [{"sha": BASE_SHA}, {"sha": HEAD_SHA}]}
        with patch.dict("os.environ", {"GITHUB_REPOSITORY": REPOSITORY}), \
                patch("release.subprocess.check_output") as request:
            request.return_value = json.dumps(commit)
            self.assertEqual(github_merge_parents(SHA), [BASE_SHA, HEAD_SHA])
            for invalid in [
                {**commit, "sha": HEAD_SHA},
                {**commit, "parents": []},
                {**commit, "parents": [{"sha": BASE_SHA}, {"sha": "invalid"}]},
            ]:
                request.return_value = json.dumps(invalid)
                with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                    github_merge_parents(SHA)

    def test_pr_opened_during_a_branch_build_prevents_that_push_overwriting_its_preview(self):
        for open_pr in [True, False]:
            write = Mock()
            published = mutate(
                "upload", "push", self.ref, HEAD_SHA, None, lambda _: HEAD_SHA, write,
                merged_pull_request=Mock(return_value=False),
                open_pull_request=Mock(return_value=open_pr),
            )
            self.assertEqual(published, not open_pr)
            self.assertEqual(write.call_count, int(not open_pr))

    def test_stale_closed_or_unverifiable_pr_never_writes(self):
        variants = [
            {**self.pull, "state": "closed"},
            {**self.pull, "merged_at": "2026-11-21T00:00:00Z"},
            {**self.pull, "head": {**self.pull["head"], "sha": "d" * 40}},
            {**self.pull, "base": {**self.pull["base"], "ref": "main"}},
            {**self.pull, "head": {**self.pull["head"], "repo": {"full_name": "fork/site"}}},
        ]
        for pull in variants:
            write = Mock()
            with self.subTest(pull=pull), self.assertRaises(ValueError):
                self.publish(write, pull=pull)
            write.assert_not_called()
        for ref in self.tips:
            write = Mock()
            tips = {**self.tips, ref: "d" * 40}
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                self.publish(write, read_tip=tips.__getitem__)
            write.assert_not_called()
        write = Mock()
        with self.assertRaises(subprocess.TimeoutExpired):
            self.publish(write, read_tip=Mock(side_effect=subprocess.TimeoutExpired("gh", 15)))
        write.assert_not_called()
        with self.assertRaises(subprocess.CalledProcessError):
            mutate("upload", "pull_request", self.ref, SHA, VERSION,
                   self.tips.__getitem__, write, event_payload=self.event,
                   read_pull=Mock(side_effect=subprocess.CalledProcessError(1, "gh")))
        write.assert_not_called()

    def test_pr_cannot_promote_even_when_its_head_branch_is_main(self):
        event = deepcopy(self.event)
        event["pull_request"]["head"]["ref"] = "main"
        write = Mock()
        with self.assertRaises(ValueError):
            mutate("promote", "pull_request", "refs/heads/main", SHA, VERSION,
                   Mock(return_value=SHA), write, event_payload=event)
        write.assert_not_called()

    def test_closed_pr_and_manual_cleanup_do_not_build_or_publish(self):
        for event_name, event in [
            ("pull_request", {**self.event, "action": "closed"}),
            ("workflow_dispatch", {"inputs": {"cleanup_pr": "9", "cleanup_ref": "feature/login"}}),
        ]:
            plan = self.plan(event_name, event=event)
            self.assertFalse(plan["build"])
            self.assertFalse(plan["publish"])

    def test_pr_revision_and_repository_metadata_must_match_the_run(self):
        for ref in ["refs/pull/10/merge", "refs/heads/feature/login"]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                self.plan(ref=ref)
        with self.assertRaises(ValueError):
            self.plan(event={**self.event, "repository": {"full_name": "another/site"}})

    def test_cli_emits_action_outputs_for_the_pr_and_skipped_push(self):
        script = Path(__file__).with_name("release.py")
        cases = [
            ("pull_request", self.event, "refs/pull/9/merge",
             {"build": "true", "publish": "true", "ref": self.ref, "preview_key": "feature/login",
              "mode": "dev"}),
            ("push", {"ref": self.ref, "repository": {"full_name": REPOSITORY}}, self.ref,
             {"build": "false", "publish": "false", "ref": "", "preview_key": ""}),
        ]
        for event_name, event, ref, expected in cases:
            with self.subTest(event_name=event_name), tempfile.TemporaryDirectory() as temp:
                payload = Path(temp) / "event.json"
                output = Path(temp) / "outputs"
                payload.write_text(json.dumps(event), encoding="utf-8")
                with patch.dict("os.environ", {
                    "GITHUB_EVENT_PATH": str(payload), "GITHUB_EVENT_NAME": event_name,
                    "GITHUB_REPOSITORY": REPOSITORY, "GITHUB_REF": ref, "GITHUB_SHA": SHA,
                    "GITHUB_OUTPUT": str(output),
                    "GH_TOKEN": "synthetic-token",
                }), patch("sys.argv", [str(script), "plan"]), \
                        patch("http.client.HTTPSConnection") as connect:
                    response = connect.return_value.getresponse.return_value
                    response.status = 200
                    response.read.return_value = json.dumps([self.pull]).encode()
                    runpy.run_path(str(script), run_name="__main__")
                self.assertEqual(dict(line.split("=", 1) for line in output.read_text().splitlines()),
                                 expected)

    def test_push_release_ref_cannot_be_substituted_by_a_plan_output(self):
        write = Mock()
        with self.assertRaises(ValueError):
            mutate("upload", "push", "refs/heads/main", SHA, None,
                   Mock(return_value=SHA), write,
                   event_payload={"ref": self.ref, "repository": {"full_name": REPOSITORY}})
        write.assert_not_called()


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
    def test_develop_and_main_stage_separate_workers_while_features_preview(self):
        self.assertEqual(upload_args("push", "refs/heads/develop"),
                         ["versions", "upload", "--name", "anonymize-dev"])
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
        self.assertLessEqual(len(f"{name}-anonymize-dev"), 63)
        long_name = preview_name(f"refs/heads/{'a' * 255}")
        self.assertLessEqual(len(f"{long_name}-anonymize-dev"), 63)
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
                self.assertIn("/workers/anonymize-dev/previews/",
                              connect.return_value.request.call_args.args[1])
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
        preview_url = f"https://{preview_name(ref)}-anonymize-dev.{DOMAIN}"
        deployment_url = f"https://dcb66c36-anonymize-dev.{DOMAIN}"
        record = {"type": "preview", "worker_name": "anonymize-dev",
                  "preview_name": preview_name(ref), "preview_urls": [preview_url],
                  "deployment_id": "dcb66c36", "deployment_urls": [deployment_url]}
        self.assertEqual(release_record(ref, [record]), (deployment_url, ""))
        for stable in [None, [], [deployment_url], [preview_url, preview_url], [preview_url + ".invalid"]]:
            with self.subTest(stable=stable), self.assertRaisesRegex(ValueError, "stable"):
                release_record(ref, [{**record, "preview_urls": stable}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "deployment_urls": [preview_url]}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "preview_name": "another-branch"}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "preview_name": "develop"}])
        with self.assertRaises(ValueError):
            release_record(ref, [{**record, "worker_name": "anonymize"}])
        for wrong in [deployment_url.replace("dcb66c36", "cafebabe"), deployment_url + ".example.org",
                      deployment_url + ":8443", deployment_url + "/path", deployment_url + "@example.org"]:
            with self.subTest(url=wrong), self.assertRaises(ValueError):
                release_record(ref, [{**record, "deployment_urls": [wrong]}])

    def test_preview_command_requests_structured_output(self):
        with patch("release.subprocess.run") as run:
            run_wrangler(["preview", "--name", "feature-login"])
        command = run.call_args.args[0]
        self.assertIn("--json", command)
        self.assertEqual(command[1:4], ["preview", "--name", "feature-login"])
        self.assertEqual(command[4:6], ["--worker-name", "anonymize-dev"])

    def test_preview_delete_does_not_request_upload_json_output(self):
        with patch("release.subprocess.run") as run:
            run_wrangler(["preview", "delete", "--name", "feature-login", "--skip-confirmation"])
        command = run.call_args.args[0]
        self.assertNotIn("--json", command)
        self.assertEqual(command[6:8], ["--worker-name", "anonymize-dev"])

    def test_production_command_uses_the_production_config(self):
        for mode, config in [("parked", "wrangler.parked.json"), ("full", "wrangler.json")]:
            with self.subTest(mode=mode), patch("release.subprocess.run") as run, \
                    patch("assets.PRODUCTION_MODE") as setting:
                setting.read_text.return_value = mode
                for args in [["triggers", "deploy"], ["versions", "upload"]]:
                    run_wrangler(args)
                    self.assertEqual(run.call_args.args[0][1:], [*args, "--config", config])

    def test_develop_version_command_targets_only_the_dev_worker(self):
        for action in [
            ["versions", "upload", "--name", "anonymize-dev"],
            ["versions", "deploy", f"{VERSION}@100%", "--yes", "--name", "anonymize-dev"],
        ]:
            with self.subTest(action=action), patch("release.subprocess.run") as run:
                run_wrangler(action)
                self.assertEqual(run.call_args.args[0][1:-2], action)

    def test_smoke_uses_immutable_deploy_not_the_branch_or_worker_alias(self):
        url = f"https://12345678-anonymize.{DOMAIN}"
        prod = {"type": "version-upload", "worker_name": "anonymize", "version_id": VERSION, "preview_url": url}
        with patch("assets.PRODUCTION_MODE") as setting:
            setting.read_text.return_value = "full"
            self.assertEqual(release_record("refs/heads/main", [prod]), (url, VERSION))
            setting.read_text.return_value = "parked"
            with self.assertRaisesRegex(ValueError, "still enabled"):
                release_record("refs/heads/main", [prod])
            del prod["preview_url"]
            self.assertEqual(release_record("refs/heads/main", [prod]), ("", VERSION))
        dev_url = f"https://12345678-anonymize-dev.{DOMAIN}"
        dev = {"type": "version-upload", "worker_name": "anonymize-dev",
               "version_id": VERSION, "preview_url": dev_url}
        self.assertEqual(release_record("refs/heads/develop", [dev]), (dev_url, VERSION))
        for change in [{"preview_url": f"https://anonymize-dev.{DOMAIN}"},
                       {"worker_name": "anonymize"},
                       {"preview_url": "https://example.invalid"}]:
            with self.assertRaises(ValueError):
                release_record("refs/heads/develop", [{**dev, **change}])
        with self.assertRaises(ValueError):
            release_record("refs/heads/main", [dev])

    def test_stale_or_unverifiable_tip_never_calls_wrangler(self):
        for action, ref in [("upload", "refs/heads/develop"), ("promote", "refs/heads/develop"),
                            ("upload", "refs/heads/main"),
                            ("promote", "refs/heads/main")]:
            for tip in ["b" * 40, "", "null", subprocess.TimeoutExpired("gh", 15)]:
                read = Mock(side_effect=[tip])
                write = Mock()
                with self.subTest(action=action, ref=ref, tip=tip), self.assertRaises((ValueError, subprocess.TimeoutExpired)):
                    mutate(action, "push", ref, SHA, VERSION, read, write)
                read.assert_called_once_with(ref)
                write.assert_not_called()

    @patch("release.production_mode", return_value="parked")
    def test_main_must_still_be_current_after_the_version_smoke(self, _mode):
        read = Mock(side_effect=[SHA, SHA, "b" * 40])
        write = Mock()
        mutate("upload", "push", "refs/heads/main", SHA, None, read, write)
        with self.assertRaises(ValueError):
            mutate("promote", "push", "refs/heads/main", SHA, VERSION, read, write)
        self.assertEqual(write.call_args_list, [call(["triggers", "deploy"]), call(["versions", "upload"])])
        mutate("promote", "push", "refs/heads/main", SHA, VERSION, lambda _: SHA, write)
        self.assertIn(f"{VERSION}@100%", write.call_args.args[0])

    @patch("release.production_mode", return_value="parked")
    def test_main_must_still_be_current_after_setting_url_policy(self, _mode):
        write = Mock()
        with self.assertRaisesRegex(ValueError, "advanced"):
            mutate("upload", "push", "refs/heads/main", SHA, None, Mock(side_effect=[SHA, HEAD_SHA]), write)
        write.assert_called_once_with(["triggers", "deploy"])

    def test_first_full_release_keeps_urls_closed_until_a_separate_current_restore(self):
        ref = "refs/heads/main"
        write = Mock()
        record = {"type": "version-upload", "worker_name": "anonymize", "version_id": VERSION}
        with patch("assets.PRODUCTION_MODE") as setting, patch("release.http.client.HTTPSConnection") as connect:
            setting.read_text.return_value = "full"
            mutate("upload", "push", ref, SHA, None, lambda _: SHA, write)
            write.assert_called_once_with(["versions", "upload"])
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.getheader.return_value = "noindex"
            response.read.return_value = b"not the notice"
            with self.assertRaisesRegex(ValueError, "apex is not parked"):
                release_record(ref, [record])
            response.read.return_value = parked_export()[0]["index.html"]
            self.assertEqual(release_record(ref, [record]), ("", VERSION))
            mutate("promote", "push", ref, SHA, VERSION, lambda _: SHA, write)
            with self.assertRaisesRegex(ValueError, "current"):
                mutate("restore-urls", "push", ref, SHA, None, lambda _: HEAD_SHA, write)
            setting.read_text.return_value = "parked"
            with self.assertRaises(ValueError):
                mutate("restore-urls", "push", ref, SHA, None, lambda _: SHA, write)
            self.assertNotIn(call(["triggers", "deploy"]), write.call_args_list)
            setting.read_text.return_value = "full"
            mutate("restore-urls", "push", ref, SHA, None, lambda _: SHA, write)
            self.assertEqual(write.call_args, call(["triggers", "deploy"]))

    def test_develop_promotes_only_a_current_verified_dev_version(self):
        read = Mock(side_effect=[SHA, "b" * 40])
        write = Mock()
        mutate("upload", "push", "refs/heads/develop", SHA, None, read, write)
        with self.assertRaises(ValueError):
            mutate("promote", "push", "refs/heads/develop", SHA, VERSION, read, write)
        write.assert_called_once_with(["versions", "upload", "--name", "anonymize-dev"])
        mutate("promote", "push", "refs/heads/develop", SHA, VERSION, lambda _: SHA, write)
        self.assertEqual(write.call_args.args[0],
                         ["versions", "deploy", f"{VERSION}@100%", "--yes",
                          "--name", "anonymize-dev"])

    def test_matching_tip_does_not_authorize_feature_preview_promotion(self):
        write = Mock()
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

        with patch("release.http.client.HTTPSConnection") as connect, \
                patch.dict("release.os.environ", {"GITHUB_REPOSITORY": REPOSITORY,
                                                  "GH_TOKEN": "synthetic-token"}):
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = json.dumps([{"number": 7}]).encode()
            self.assertEqual(github_pull_requests(ref, "all"), [{"number": 7}])
        endpoint = connect.return_value.request.call_args.args[1]
        self.assertIn("head=jamesconsultingllc%3Afeature%2F%23123", endpoint)

    def test_pull_request_lookup_paginates_without_requiring_gh(self):
        pages = [[{"number": index} for index in range(100)], [{"number": 100}]]
        with patch("release.http.client.HTTPSConnection") as connect, \
                patch.dict("release.os.environ", {"GITHUB_REPOSITORY": REPOSITORY,
                                                  "GH_TOKEN": "synthetic-token"}):
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.side_effect = [json.dumps(page).encode() for page in pages]
            self.assertEqual(len(github_pull_requests("refs/heads/feature/login", "open")), 101)
            requests = connect.return_value.request.call_args_list
            self.assertIn("page=1", requests[0].args[1])
            self.assertIn("page=2", requests[1].args[1])
            self.assertEqual(connect.return_value.close.call_count, 2)

    def test_pull_request_lookup_rejects_http_errors_and_invalid_pages(self):
        for status, payload in [(403, {}), (302, []), (200, {}), (200, [None])]:
            with self.subTest(status=status, payload=payload), \
                    patch("release.http.client.HTTPSConnection") as connect, \
                    patch.dict("release.os.environ", {"GITHUB_REPOSITORY": REPOSITORY,
                                                      "GH_TOKEN": "synthetic-token"}):
                response = connect.return_value.getresponse.return_value
                response.status = status
                response.read.return_value = json.dumps(payload).encode()
                with self.assertRaises((RuntimeError, ValueError)):
                    github_pull_requests("refs/heads/feature/login", "open")
                connect.return_value.close.assert_called_once()


class ParkedTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.out = Path(temp.name) / "out"

    def test_only_main_push_can_park_and_bad_setting_never_builds(self):
        with patch("assets.PRODUCTION_MODE", self.out):
            with self.assertRaisesRegex(ValueError, "Missing production-mode"):
                site_mode("push", "refs/heads/main")
            for value in ["", "FULL", "full\nparked", "unknown", " full"]:
                self.out.write_text(value)
                with self.subTest(value=value), self.assertRaisesRegex(ValueError, "production-mode"):
                    site_mode("push", "refs/heads/main")
            for value in ["parked", "full"]:
                self.out.write_text(value + "\n")
                self.assertEqual(site_mode("push", "refs/heads/main"), value)
                self.assertEqual(site_mode("push", "refs/heads/develop"), "dev")
                self.assertEqual(site_mode("push", "refs/heads/feature/test"), "dev")
                self.assertEqual(site_mode("pull_request", "refs/heads/main"), "dev")

    def test_parked_artifact_has_no_other_files_or_changed_bytes(self):
        prepare(self.out, SHA, mode="parked")
        prepare(self.out, SHA, mode="parked", verify=True)
        self.assertEqual({p.name for p in self.out.iterdir()},
                         {"index.html", "404.html", "_headers", "_redirects", "robots.txt"})
        self.assertNotIn("/", (self.out / "robots.txt").read_text())
        for name in ["extra.txt", "privacy.html", "chunk.js.map", "photo.png", ".hidden", "_next"]:
            with self.subTest(name=name):
                extra = self.out / name
                extra.write_bytes(b"unwanted")
                with self.assertRaisesRegex(ValueError, "unexpected file"):
                    prepare(self.out, SHA, mode="parked", verify=True)
                extra.unlink()
        (self.out / "index.html").write_text("<script></script>")
        with self.assertRaisesRegex(ValueError, "reviewed source"):
            prepare(self.out, SHA, mode="parked", verify=True)

    def test_parked_smoke_requires_noindex_and_refuses_content_on_full_site_routes(self):
        prepare(self.out, SHA, mode="parked")
        files, csp = parked_export()
        headers = {"X-Site-Revision": SHA, "Content-Security-Policy": csp,
                   "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex"}
        with patch("smoke.http.client.HTTPSConnection") as connect:
            client = connect.return_value
            response = client.getresponse.return_value
            response.getheader.side_effect = headers.get

            def serve(method, route, headers):
                name = route[1:] or "index.html"
                response.status = 200 if name in files else 404
                response.read.return_value = files.get(name, files["404.html"])
                if route == leaked:
                    response.read.return_value = b"full site"

            client.request.side_effect = serve
            for leaked in ["/manual", "/privacy", "/es"]:
                with self.subTest(route=leaked), self.assertRaisesRegex(ValueError, f"content at {leaked}"):
                    smoke("https://site.test", self.out, SHA, "parked")
            leaked = None
            del headers["X-Robots-Tag"]
            with self.assertRaisesRegex(ValueError, "noindex"):
                smoke("https://site.test", self.out, SHA, "parked")


def write_export(out):
    static = out / "_next" / "static"
    static.mkdir(parents=True)
    (static / "app.js").write_text("/* synthetic chunk */")
    (static / "app.css").write_text("body {}")
    html = ('<html lang="en"><link rel="stylesheet" href="/_next/static/app.css">'
            '<script src="/_next/static/app.js"></script><script>void 0</script></html>')
    for name in ["index.html", "privacy.html", "404.html"]:
        (out / name).write_text(html.replace("<html", f'<html data-page="{name}"'))


class DevCopyTests(unittest.TestCase):
    TAG = "noindex, nofollow, noarchive, nosnippet, noimageindex"
    ROBOTS = (b"# Development copy. Search engines may read it only to see the noindex header.\n"
              b"User-agent: Googlebot\nUser-agent: Bingbot\nUser-agent: DuckDuckBot\nUser-agent: Applebot\n"
              b"Disallow:\n\nUser-agent: *\nDisallow: /\n")
    VERSION_URL = f"https://12345678-anonymize-dev.{DOMAIN}"

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.out = Path(temp.name) / "out"
        self.out.mkdir()
        write_export(self.out)

    def serve(self, origin, mode, tag):
        """Serve the export like Workers assets; tag(path) is the X-Robots-Tag value, or None."""
        out = self.out
        requested = []

        class Connection:
            def __init__(self, *args, **kwargs):
                pass

            def request(self, method, path, headers):
                requested.append(path)
                self.path = path
                self.file = out / {"/": "index.html", "/privacy": "privacy.html"}.get(path, path[1:])
                self.status = 200
                if not self.file.is_file():
                    self.file, self.status = out / "404.html", 404

            def getresponse(self):
                return self

            def read(self, size):
                return self.file.read_bytes()[:size]

            def getheader(self, name):
                csp = content_security_policy(page_assets(out, self.file).hashes) if self.file.suffix == ".html" else None
                return {"X-Site-Revision": SHA, "X-Content-Type-Options": "nosniff",
                        "Content-Security-Policy": csp, "X-Robots-Tag": tag(self.path)}.get(name)

            def close(self):
                pass

        with patch("smoke.http.client.HTTPSConnection", side_effect=Connection), \
                patch("smoke.http.client.HTTPConnection", side_effect=Connection):
            smoke(origin, out, SHA, mode)
        return requested

    def test_non_production_build_marks_every_path_and_serves_the_dev_robots_txt(self):
        prepare(self.out, SHA)
        self.assertEqual((self.out / "robots.txt").read_bytes(), self.ROBOTS)
        headers = (self.out / "_headers").read_text()
        self.assertEqual([line for line in headers.splitlines() if not line.startswith(" ")], ["/*"])
        self.assertIn(f"\n  X-Robots-Tag: {self.TAG}\n", headers)
        prepare(self.out, SHA, verify=True)
        prepare(self.out, SHA, verify=True, mode="dev")

    def test_production_full_release_contains_neither_marker(self):
        prepare(self.out, SHA, mode="full")
        self.assertFalse((self.out / "robots.txt").exists())
        self.assertNotIn("X-Robots-Tag", (self.out / "_headers").read_text())
        prepare(self.out, SHA, verify=True, mode="full")

    def test_publish_refuses_a_dev_artifact_for_production_and_the_reverse(self):
        prepare(self.out, SHA)
        with self.assertRaisesRegex(ValueError, "robots"):
            prepare(self.out, SHA, verify=True, mode="full")
        (self.out / "_headers").unlink()
        with self.assertRaisesRegex(ValueError, "robots"):
            prepare(self.out, SHA, mode="full")
        (self.out / "robots.txt").unlink()
        prepare(self.out, SHA, mode="full")
        with self.assertRaises(ValueError):
            prepare(self.out, SHA, verify=True, mode="dev")
        (self.out / "robots.txt").write_bytes(self.ROBOTS)
        with self.assertRaisesRegex(ValueError, "robots"):
            prepare(self.out, SHA, verify=True, mode="full")

    def test_dev_verify_requires_the_exact_robots_txt_and_header(self):
        prepare(self.out, SHA)
        robots = self.out / "robots.txt"
        for content in [None, b"User-agent: *\nDisallow:\n", self.ROBOTS.replace(b"Disallow: /", b"Disallow:")]:
            with self.subTest(content=content):
                robots.unlink(missing_ok=True)
                if content is not None:
                    robots.write_bytes(content)
                with self.assertRaisesRegex(ValueError, "robots"):
                    prepare(self.out, SHA, verify=True)
        robots.write_bytes(self.ROBOTS)
        headers = self.out / "_headers"
        headers.write_text(headers.read_text().replace(", noimageindex", ""))
        with self.assertRaisesRegex(ValueError, "headers"):
            prepare(self.out, SHA, verify=True)

    def test_actions_refuse_an_artifact_kind_that_does_not_match_the_event(self):
        prepare(self.out, SHA)
        cases = [("push", "refs/heads/develop", "full"), ("pull_request", "refs/pull/9/merge", "full"),
                 ("push", "refs/heads/feature/test", "parked"), ("push", "refs/heads/main", "dev")]
        for script, args in [("assets.py", ["verify", str(self.out), SHA]),
                             ("smoke.py", ["https://site.test", str(self.out), SHA])]:
            for event, ref, mode in cases:
                with self.subTest(script=script, ref=ref, mode=mode), patch.dict("os.environ", {
                        "GITHUB_ACTIONS": "true", "GITHUB_EVENT_NAME": event, "GITHUB_REF": ref}), \
                        patch("sys.argv", [script, *args, mode]), \
                        patch("http.client.HTTPSConnection") as connect, \
                        self.assertRaisesRegex(SystemExit, "does not match the release target"):
                    runpy.run_path(str(Path(__file__).with_name(script)), run_name="__main__")
                connect.assert_not_called()
        with patch.dict("os.environ", {"GITHUB_ACTIONS": "true", "GITHUB_EVENT_NAME": "push",
                                       "GITHUB_REF": "refs/heads/develop"}), \
                patch("sys.argv", ["assets.py", "verify", str(self.out), SHA, "dev"]):
            runpy.run_path(str(Path(__file__).with_name("assets.py")), run_name="__main__")

    def test_dev_smoke_requires_our_header_except_where_cloudflare_replaces_it(self):
        prepare(self.out, SHA)
        requested = self.serve("http://127.0.0.1:8787", "dev", lambda path: self.TAG)
        self.assertIn("/robots.txt", requested)
        self.assertIn("/__ci_missing_route", requested)
        # Cloudflare replaces our header with its own noindex on Version and Preview URLs.
        for tag in ["noindex", self.TAG, "noindex, " + self.TAG, self.TAG.upper().replace(", ", ",")]:
            with self.subTest(tag=tag):
                self.serve(self.VERSION_URL, "dev", lambda path, tag=tag: tag)
        for tag in [None, "", "noindex, nofollow", self.TAG + ", index", self.TAG + ", all"]:
            with self.subTest(tag=tag), self.assertRaisesRegex(ValueError, "X-Robots-Tag at /"):
                self.serve(self.VERSION_URL, "dev", lambda path, tag=tag: tag)
        # The shared dev address and local Workers must send exactly ours.
        for origin in [f"https://anonymize-dev.{DOMAIN}", "http://127.0.0.1:8787"]:
            self.serve(origin, "dev", lambda path: self.TAG)
            for tag in [None, "noindex"]:
                with self.subTest(origin=origin, tag=tag), self.assertRaisesRegex(ValueError, "X-Robots-Tag at /"):
                    self.serve(origin, "dev", lambda path, tag=tag: tag)
        for missing in ["/robots.txt", "/__ci_missing_route", "/_next/static/app.js"]:
            with self.subTest(missing=missing), self.assertRaisesRegex(ValueError, f"X-Robots-Tag at {missing}"):
                self.serve(self.VERSION_URL, "dev", lambda path, missing=missing: None if path == missing else self.TAG)

    def test_dev_smoke_refuses_an_export_without_the_dev_robots_txt(self):
        prepare(self.out, SHA)
        (self.out / "robots.txt").write_bytes(b"User-agent: *\nDisallow:\n")
        with self.assertRaisesRegex(ValueError, "robots"):
            self.serve(self.VERSION_URL, "dev", lambda path: self.TAG)
        (self.out / "robots.txt").unlink()
        with self.assertRaisesRegex(ValueError, "robots"):
            self.serve(self.VERSION_URL, "dev", lambda path: self.TAG)

    def test_production_smoke_refuses_either_marker(self):
        prepare(self.out, SHA, mode="full")
        requested = self.serve("https://anonymizedesktop.com", "full", lambda path: None)
        self.assertIn("/robots.txt", requested)
        self.serve("http://127.0.0.1:8787", "full", lambda path: None)
        version_url = f"https://12345678-anonymize.{DOMAIN}"
        # The production Version URL carries only Cloudflare's own noindex.
        for tag in [None, "noindex"]:
            self.serve(version_url, "full", lambda path, tag=tag: tag)
        for origin, tag in [("https://anonymizedesktop.com", "noindex"), ("https://anonymizedesktop.com", self.TAG),
                            ("http://127.0.0.1:8787", self.TAG), (version_url, self.TAG),
                            (version_url, "noindex, nofollow")]:
            with self.subTest(origin=origin, tag=tag), self.assertRaisesRegex(ValueError, "X-Robots-Tag at /"):
                self.serve(origin, "full", lambda path, tag=tag: tag)
        (self.out / "robots.txt").write_bytes(self.ROBOTS)
        with self.assertRaisesRegex(ValueError, "robots"):
            self.serve("https://anonymizedesktop.com", "full", lambda path: None)


class ExportTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.out = Path(temp.name)
        write_export(self.out)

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
        for path in ["$d$slug/payload.txt", "manual/anonymizing-files/$d$slug/payload.txt",
                     "manual/anonymizing-files/__next.manual/$d$other/payload.txt",
                     "__next.manual.$d$slug.__PAGE__.txt",
                     "manual/anonymizing-files/__next.manual.$d$other.__PAGE__.txt",
                     "manual/anonymizing-files/__next.manual/$d$slug/server.js"]:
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
            response.getheader.return_value = SHA
            with self.assertRaisesRegex(ValueError, "content"):
                smoke("https://site.test", self.out, SHA, "full")
            response.read.return_value = body
            response.getheader.return_value = "b" * 40
            with self.assertRaisesRegex(ValueError, "revision"):
                smoke("https://site.test", self.out, SHA, "full")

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
                smoke("https://site.test", self.out, SHA, "full")

    def test_smoke_names_an_older_version_instead_of_reporting_changed_content(self):
        with patch("smoke.http.client.HTTPSConnection") as connect:
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = b"older build"
            response.getheader.return_value = "b" * 40
            with self.assertRaisesRegex(ValueError, "Expected revision .* got b{40}"):
                smoke("https://site.test", self.out, SHA, "full")

    def test_smoke_waits_for_a_new_version_then_gives_up(self):
        clock = [0.0]

        def sleep(seconds):
            clock[0] += seconds

        with (
            patch("smoke.time.monotonic", side_effect=lambda: clock[0]),
            patch("smoke.time.sleep", side_effect=sleep),
            patch("builtins.print"),
        ):
            with patch("smoke.smoke", side_effect=lambda *_: None if clock[0] >= 60 else self.fail_old()) as check:
                wait_until_served("https://site.test", self.out, SHA)
            self.assertGreater(check.call_count, 1)
            self.assertLess(clock[0], 70)
            clock[0] = 0.0
            with patch("smoke.smoke", side_effect=ValueError("old")), self.assertRaisesRegex(ValueError, "old"):
                wait_until_served("https://site.test", self.out, SHA)
            self.assertGreaterEqual(clock[0], 120)
            self.assertLess(clock[0], 130)

    @staticmethod
    def fail_old():
        raise ValueError("old")

    def test_smoke_allows_only_cloudflares_script_and_only_on_public_domains(self):
        script = INJECTED_SCRIPT.replace("RAY", "a6e856ca1e9e592e").replace("TIME", "MTc5ODAzOTEwOA==").encode()
        end = b"</body></html>"
        for html in self.out.rglob("*.html"):
            html.write_bytes(html.read_bytes().removesuffix(end) + end)
        out = self.out

        def run(origin, inject):
            class Connection:
                def __init__(self, *args, **kwargs):
                    pass

                def request(self, method, path, headers):
                    name = {"/": "index.html", "/privacy": "privacy.html", "/__ci_missing_route": "404.html",
                            "/robots.txt": "404.html"}.get(path)
                    self.file = out / (name or (path[1:] if Path(path).suffix else path[1:] + ".html"))
                    self.status = 404 if path in ("/__ci_missing_route", "/robots.txt") else 200

                def getresponse(self):
                    return self

                def read(self, size):
                    body = self.file.read_bytes()
                    return (inject(body) if self.file.suffix == ".html" else body)[:size]

                def getheader(self, name):
                    csp = content_security_policy(page_assets(out, self.file).hashes) if self.file.suffix == ".html" else None
                    return {"X-Site-Revision": SHA, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": csp}.get(name)

                def close(self):
                    pass

            with patch("smoke.http.client.HTTPSConnection", side_effect=Connection):
                smoke(origin, out, SHA, "full")

        def before_end(extra):
            return lambda body: body.removesuffix(end) + extra + end

        run("https://site.test", lambda body: body)
        run("https://site.test", before_end(script))
        rejected = {
            "another script": before_end(b"<script>alert(1)</script>"),
            "a changed path": before_end(script.replace(b"/cdn-cgi/", b"//evil.test/")),
            "a changed file": before_end(script.replace(b"main.js", b"main.js.unexpected")),
            "added code": before_end(script.replace(b"</script>", b"console.log('unexpected');</script>")),
            "two request IDs": before_end(script.replace(b"ray=a6e856ca1e9e592e", b"ray=" + b"0" * 16)),
            "code in the ID": before_end(script.replace(b"a6e856ca1e9e592e", b"a6e856ca'+alert()")),
            "code in the time": before_end(script.replace(b"MTc5ODAzOTEwOA==", b"'+alert(1)+'")),
            "a second script": before_end(script + b"<script>alert(1)</script>"),
            "the script twice": before_end(script + script),
            "the script elsewhere": lambda body: script + body,
            "content after the page": lambda body: before_end(script)(body) + b"<p>extra</p>",
        }
        for name, inject in rejected.items():
            with self.subTest(rejected=name), self.assertRaises(ValueError):
                run("https://site.test", inject)
        with self.assertRaises(ValueError):
            run("https://abc-anonymize-dev.example.workers.dev", before_end(script))

    def test_smoke_uses_navigation_requests_for_html_pages(self):
        requests = []
        out = self.out
        (out / "manual").mkdir()
        (out / "manual.html").write_bytes((out / "index.html").read_bytes())
        (out / "manual" / "anonymizing-files.html").write_bytes((out / "privacy.html").read_bytes())

        class Response:
            def __init__(self, path):
                filename = {
                    "/": "index.html",
                    "/privacy": "privacy.html",
                    "/__ci_missing_route": "404.html",
                    "/robots.txt": "404.html",
                }.get(path, path.removeprefix("/") if Path(path).suffix else f"{path.removeprefix('/')}.html")
                self.status = 404 if path in ("/__ci_missing_route", "/robots.txt") else 200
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
            smoke("https://site.test", self.out, SHA, "full")

        for path, headers in requests:
            with self.subTest(identified=path):
                self.assertEqual(headers["User-Agent"], "anonymize-site-smoke/1.0")
        for path in ["/", "/privacy", "/manual", "/manual/anonymizing-files", "/__ci_missing_route"]:
            with self.subTest(path=path):
                headers = next(headers for requested, headers in requests if requested == path)
                self.assertEqual(headers["Sec-Fetch-Mode"], "navigate")
