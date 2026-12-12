import json
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from datetime import datetime, timedelta, timezone
from io import StringIO
from pathlib import Path
from zlib import crc32

import update_stats as stats

SCORE_POOL = 12


def plugin(plugin_id, repository="https://github.com/owner/plugins"):
    return {"id": plugin_id, "repository": repository}


def release(published_at, *assets, tag="demo.p01_1.0.0", name=None, body=None):
    return {
        "draft": False,
        "prerelease": False,
        "published_at": published_at,
        "tag_name": tag,
        "name": name,
        "body": body,
        "assets": [
            {"id": crc32(name.encode()), "name": name, "download_count": count, "created_at": published_at}
            for name, count in assets
        ],
    }


class FakeGitHub:
    """按仓库返回固定星数与下载量，避免测试访问真实 GitHub。"""

    def __init__(self, repositories):
        self.repositories = repositories

    def __call__(self, path, token):
        if "/releases?" in path:
            key = path.split("/repos/")[1].split("/releases?")[0]
            page = int(path.rsplit("page=", 1)[1])
            if page > 1:
                return []
            return [
                release(
                    "2026-12-01T00:00:00Z",
                    *[
                        (f"demo.p{index:02d}_1.0.0.zip", 100 * index + 1)
                        for index in range(1, SCORE_POOL + 1)
                    ],
                )
            ]
        return {"stargazers_count": 3}


class SnapshotTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.index = self.root / "index.json"
        self.output = self.root / "stats.json"

    def write_index(self, count):
        plugins = [plugin(f"demo.p{index:02d}", "https://github.com/owner/plugins") for index in range(1, count + 1)]
        self.index.write_text(json.dumps({"plugins": plugins}), encoding="utf-8")

    def run_script(self, now, fetch=None):
        with redirect_stdout(StringIO()), redirect_stderr(StringIO()):
            return stats.run(self.index, self.output, "token", now, False, fetch or FakeGitHub({}))

    def document(self):
        return json.loads(self.output.read_text(encoding="utf-8"))

    def prepare(self, now):
        """先跑前一天留下采样基线，再跑目标时刻，趋势分数才有可比的两天数据。"""
        self.write_index(SCORE_POOL)
        self.assertEqual(0, self.run_script(now - timedelta(days=1)))
        self.assertEqual(0, self.run_script(now))

    def test_emits_v3_snapshot_with_remaining_periods(self):
        self.write_index(SCORE_POOL)
        for hour in (20, 23, 2, 5, 8, 14, 19):
            day = 12 if hour >= 20 else 13
            now = datetime(2026, 12, day, hour, 30, tzinfo=timezone.utc)
            if self.output.exists():
                self.output.unlink()
            self.assertEqual(0, self.run_script(now))
            document = self.document()

            self.assertEqual(3, document["schema_version"])
            self.assertEqual(stats.format_iso(now), document["generated_at"])
            start, index = stats.period_bounds(now)
            self.assertEqual(stats.PERIODS_PER_DAY - index, len(document["periods"]))
            for step, period in enumerate(document["periods"]):
                self.assertEqual(stats.format_iso(start + timedelta(seconds=step * stats.PERIOD_SECONDS)),
                                 period["starts_at"])
                self.assertLessEqual(len(period["recommendations"]), stats.RECOMMENDATION_SLOTS)
                self.assertEqual(len(set(period["recommendations"])), len(period["recommendations"]))
                self.assertTrue(set(period["recommendations"]) <= set(document["plugins"]))

    def test_recommendation_lists_rotate_between_periods(self):
        self.prepare(datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc))
        document = self.document()
        shown = [period["recommendations"] for period in document["periods"]]

        self.assertEqual(4, len(shown))
        self.assertTrue(all(len(ids) == stats.RECOMMENDATION_SLOTS for ids in shown))
        self.assertGreater(len({tuple(ids) for ids in shown}), 1)

    def test_small_catalog_has_no_recommendations(self):
        self.write_index(stats.FRONT_SIZE)
        self.assertEqual(0, self.run_script(datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc)))
        document = self.document()

        for period in document["periods"]:
            self.assertEqual([], period["recommendations"])
        for entry in document["plugins"].values():
            self.assertEqual([0] * len(document["periods"]), entry["recommendation"])

    def test_priorities_follow_periods_and_stay_in_range(self):
        self.write_index(SCORE_POOL)
        self.assertEqual(0, self.run_script(datetime(2026, 12, 12, 23, 0, tzinfo=timezone.utc)))
        document = self.document()
        remaining = len(document["periods"])

        for plugin_id, entry in document["plugins"].items():
            self.assertEqual(remaining, len(entry["recommendation"]))
            for priority in entry["recommendation"]:
                self.assertIs(type(priority), int)
                self.assertLessEqual(abs(priority), stats.MAX_PRIORITY)
            self.assertRegex(entry["repository"], r"^[a-z0-9_.-]+/[a-z0-9_.-]+$")
            self.assertTrue(entry["score"] is None or entry["score"] >= 0)

    def test_second_run_in_the_same_period_keeps_snapshot(self):
        self.write_index(SCORE_POOL)
        now = datetime(2026, 12, 12, 20, 10, tzinfo=timezone.utc)
        self.assertEqual(0, self.run_script(now))
        first = self.document()
        self.assertEqual(0, self.run_script(now + timedelta(hours=1)))
        self.assertEqual(first, self.document())

    def test_next_period_refreshes_snapshot(self):
        self.prepare(datetime(2026, 12, 12, 20, 10, tzinfo=timezone.utc))
        first = self.document()
        self.assertEqual(0, self.run_script(datetime(2026, 12, 13, 2, 0, tzinfo=timezone.utc)))
        document = self.document()

        self.assertEqual(3, len(document["periods"]))
        self.assertEqual("2026-12-13T02:00:00Z", document["periods"][0]["starts_at"])

    def test_reuses_previous_samples_for_scores(self):
        self.prepare(datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc))
        first = self.document()
        self.assertEqual(0, self.run_script(datetime(2026, 12, 13, 20, 0, tzinfo=timezone.utc), FakeGitHub({})))
        second = self.document()

        self.assertEqual(set(first["plugins"]), set(second["plugins"]))
        self.assertTrue(any(entry["score"] is not None for entry in first["plugins"].values()))
        self.assertEqual(first["state"]["samples"].keys(), second["state"]["samples"].keys())

    def test_snapshot_carries_one_latest_release_per_plugin(self):
        self.write_index(SCORE_POOL)
        self.assertEqual(0, self.run_script(datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc)))
        document = self.document()

        for plugin_id, entry in document["plugins"].items():
            latest = entry["latest_release"]
            self.assertEqual(
                {"version", "name", "published_at", "downloads", "notes", "truncated"},
                set(latest),
            )
            index = int(plugin_id.rsplit("p", 1)[1])
            # 只留该插件自己的 zip，下载量与资产一一对应。
            self.assertEqual(100 * index + 1, latest["downloads"])
            self.assertEqual("2026-12-01T00:00:00Z", latest["published_at"])
            self.assertFalse(latest["truncated"])

    def test_latest_release_picks_newest_published_version(self):
        releases = [
            release("2026-12-05T00:00:00Z", ("demo.p01_1.0.1.zip", 7), tag="demo.p01_1.0.1", body="新版"),
            release("2026-12-01T00:00:00Z", ("demo.p01_1.0.0.zip", 3), tag="demo.p01_1.0.0"),
            # 同仓库其它插件的发版不该被当成这个插件的版本。
            release("2026-12-09T00:00:00Z", ("demo.p02_2.0.0.zip", 9), tag="demo.p02_2.0.0"),
        ]

        latest = stats.latest_release("demo.p01", releases)

        self.assertEqual("demo.p01_1.0.1", latest["version"])
        self.assertEqual(7, latest["downloads"])
        self.assertEqual("新版", latest["notes"])

    def test_latest_release_notes_are_truncated(self):
        body = "改" * (stats.MAX_LATEST_NOTES + 50)
        releases = [release("2026-12-05T00:00:00Z", ("demo.p01_1.0.0.zip", 1), body=body)]

        latest = stats.latest_release("demo.p01", releases)

        self.assertEqual(stats.MAX_LATEST_NOTES, len(latest["notes"]))
        self.assertTrue(latest["truncated"])

    def test_plugin_without_matching_asset_has_no_latest_release(self):
        releases = [release("2026-12-05T00:00:00Z", ("other_1.0.0.zip", 1))]

        self.assertIsNone(stats.latest_release("demo.p01", releases))

    def test_periods_are_deterministic_for_the_same_clock(self):
        now = datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc)
        scores = {f"demo.p{index:02d}": float(SCORE_POOL - index) for index in range(1, SCORE_POOL + 1)}

        self.assertEqual(
            stats.build_periods(scores, now),
            stats.build_periods(dict(reversed(list(scores.items()))), now),
        )

if __name__ == "__main__":
    unittest.main()
