import unittest
from unittest.mock import patch

import sync_upstream as sync


def entry(plugin_id="demo.plugin", version="1.0.0", repository="https://github.com/Owner/repo"):
    return {
        "id": plugin_id,
        "name": {"default": "Demo"},
        "description": {"default": "Demo plugin"},
        "author": plugin_id.split(".")[0],
        "repository": repository,
        "license": "MIT",
        "tags": ["tool"],
        "version": version,
    }


def manifest(plugin_id="demo.plugin", version="1.0.0", repository="https://github.com/Owner/repo"):
    return {"id": plugin_id, "version": version, "repository": repository}


class SemverTest(unittest.TestCase):
    def test_orders_release_above_prerelease(self):
        self.assertGreater(sync.semver_key("1.2.0"), sync.semver_key("1.2.0-rc1"))
        self.assertGreater(sync.semver_key("1.10.0"), sync.semver_key("1.9.9"))
        self.assertGreater(sync.semver_key("1.2.0-rc2"), sync.semver_key("1.2.0-rc1"))

    def test_is_newer_only_for_higher_versions(self):
        self.assertTrue(sync.is_newer("1.6.1", "1.6.0"))
        self.assertFalse(sync.is_newer("1.6.0", "1.6.0"))
        self.assertFalse(sync.is_newer("1.6.0", "1.6.1"))
        self.assertFalse(sync.is_newer(None, "1.6.1"))


class BuildEntryTest(unittest.TestCase):
    def test_repository_follows_manifest(self):
        adopted = sync.build_entry(
            entry(repository="https://github.com/mirror/store"),
            manifest(repository="https://github.com/Owner/repo"),
        )
        self.assertEqual(adopted["repository"], "https://github.com/Owner/repo")

    def test_keeps_upstream_fields(self):
        adopted = sync.build_entry(entry(), manifest())
        self.assertEqual(adopted["version"], "1.0.0")
        self.assertEqual(adopted["tags"], ["tool"])
        self.assertNotIn("extra", adopted)

    def test_rejects_manifest_with_other_id_or_version(self):
        with self.assertRaises(sync.SkipEntry):
            sync.build_entry(entry(), manifest(plugin_id="other.plugin"))
        with self.assertRaises(sync.SkipEntry):
            sync.build_entry(entry(), manifest(version="2.0.0"))

    def test_ignores_non_github_manifest_repository(self):
        adopted = sync.build_entry(
            entry(), manifest(repository="https://example.com/Owner/repo")
        )
        self.assertEqual(adopted["repository"], "https://github.com/Owner/repo")


class SyncTest(unittest.TestCase):
    def setUp(self):
        self.logs = []
        self.manifest = patch.object(
            sync, "fetch_manifest", side_effect=lambda item, token: manifest(
                item["id"], item["version"], "https://github.com/Owner/repo"
            )
        )
        self.manifest.start()
        self.addCleanup(self.manifest.stop)

    def run_sync(self, index, upstream, add_new=True):
        return sync.sync(index, upstream, add_new=add_new, token=None, log=self.logs.append)

    def test_updates_only_newer_versions(self):
        index = {"schema_version": 1, "plugins": [entry(version="1.6.0")]}
        changed = self.run_sync(index, [entry(version="1.6.0")])
        self.assertEqual(changed, [])
        changed = self.run_sync(index, [entry(version="1.6.1")])
        self.assertEqual(changed, ["更新 demo.plugin 1.6.0 → 1.6.1"])
        self.assertEqual(index["plugins"][0]["version"], "1.6.1")

    def test_appends_new_plugins_unless_disabled(self):
        index = {"schema_version": 1, "plugins": []}
        self.assertEqual(self.run_sync(index, [entry(version="1.0.0")], add_new=False), [])
        self.assertEqual(index["plugins"], [])
        self.assertEqual(
            self.run_sync(index, [entry(version="1.0.0")]), ["新增 demo.plugin 1.0.0"]
        )
        self.assertEqual(len(index["plugins"]), 1)

    def test_skips_entries_whose_package_does_not_match(self):
        self.manifest.stop()
        with patch.object(sync, "fetch_manifest", side_effect=sync.SkipEntry("包内版本不符")):
            index = {"schema_version": 1, "plugins": []}
            self.assertEqual(self.run_sync(index, [entry()]), [])
            self.assertEqual(index["plugins"], [])


if __name__ == "__main__":
    unittest.main()
