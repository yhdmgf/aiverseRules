#!/usr/bin/env python3
"""采集插件下载量，生成近期趋势与按时段轮换的推荐名单（schema v3）。"""

import argparse
import json
import math
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import median

from validate_index import asset_version, parse_repository

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INDEX = ROOT / "index.json"
DEFAULT_OUTPUT = ROOT / "stats.json"
# 采样状态单独成文件：客户端只读 stats.json，历史样本不必跟着下发。
STATE_NAME = "stats-state.json"
API = "https://api.github.com"
USER_AGENT = "aicode-plugin-stats"
PER_PAGE = 100
MAX_RELEASE_PAGES = 3
SCHEMA_VERSION = 3
SHORT_WINDOW = 7
LONG_WINDOW = 28
SHORT_WEIGHT = 0.7
FRONT_SIZE = 10
TREND_SIZE = 6
RECOMMENDATION_SLOTS = 4
PERIOD_SECONDS = 6 * 60 * 60
PERIODS_PER_DAY = 4
DAY_START_HOUR = 20
MAX_PRIORITY = 1_000_000_000
PRIORITY_STEP = 1_000_000
# 兜底更新日志的正文上限：只够看清这一版改了什么，避免快照被 changelog 撑大。
MAX_LATEST_NOTES = 1200


class RateLimitError(RuntimeError):
    """GitHub API 匿名或令牌限额耗尽。"""


def escape_annotation(text):
    return text.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def warning(message):
    # 只用 warning：这个脚本的任何一项抓取失败都只跳过该项，不能把工作流染红，
    # 否则 data 分支不更新，客户端热榜会停在旧数据上。
    print(f"::warning file=stats.json::{escape_annotation(message)}", file=sys.stderr)


def api_headers(token):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": USER_AGENT,
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def api_get(path, token):
    request = urllib.request.Request(f"{API}{path}", headers=api_headers(token))
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            return None
        if exc.code == 403 and exc.headers.get("X-RateLimit-Remaining") == "0":
            raise RateLimitError("GitHub API 触发限流，请配置 GITHUB_TOKEN") from exc
        if exc.code == 429:
            raise RateLimitError("GitHub API 触发限流，请稍后重试") from exc
        raise RuntimeError(f"GitHub API 返回 HTTP {exc.code}: {path}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"GitHub API 请求失败: {path}: {exc.reason}") from exc
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"GitHub API 返回非法 JSON: {path}") from exc


def parse_iso(value):
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip()
    if text.endswith("Z"):
        text = f"{text[:-1]}+00:00"
    try:
        result = datetime.fromisoformat(text)
    except ValueError:
        return None
    if result.tzinfo is None:
        result = result.replace(tzinfo=timezone.utc)
    return result.astimezone(timezone.utc)


def format_iso(value):
    return value.astimezone(timezone.utc).replace(microsecond=0).isoformat().replace(
        "+00:00", "Z"
    )


def plugin_assets(plugin_id, releases):
    assets = {}
    released_at = None
    for release in releases:
        if release.get("draft"):
            continue
        published_at = parse_iso(release.get("published_at"))
        for asset in release.get("assets") or []:
            if asset_version(plugin_id, asset.get("name", "")) is None:
                continue
            asset_id = asset.get("id")
            count = asset.get("download_count")
            if type(asset_id) is not int or type(count) is not int or count < 0:
                raise RuntimeError("Release 资产标识或下载计数无效")
            created_at = parse_iso(asset.get("created_at"))
            available_at = max(published_at, created_at) if published_at and created_at else None
            assets[str(asset_id)] = (count, available_at)
            if published_at and (released_at is None or published_at > released_at):
                released_at = published_at
    return assets, released_at


def latest_release(plugin_id, releases):
    """取该插件最新一版，供客户端发布列表拉不到时兜底展示。

    只保留一条：版本号、标题、发布时间、该版本 zip 的下载量与正文（截断）。
    全量历史日志不放进快照——它随「插件数 × 版本数」线性增长，几万行只是起点。
    """
    candidates = []
    for release in releases:
        if release.get("draft"):
            continue
        matched = [
            asset for asset in (release.get("assets") or [])
            if asset_version(plugin_id, asset.get("name", "")) is not None
        ]
        if not matched:
            continue
        candidates.append((parse_iso(release.get("published_at")), release, matched))
    if not candidates:
        return None
    candidates.sort(key=lambda item: item[0] or datetime.min.replace(tzinfo=timezone.utc), reverse=True)
    published_at, release, matched = candidates[0]
    downloads = 0
    for asset in matched:
        count = asset.get("download_count")
        if type(count) is not int or count < 0:
            raise RuntimeError("Release 下载计数无效")
        downloads += count
    name = release.get("name")
    notes = (release.get("body") or "").strip()
    return {
        "version": release.get("tag_name") or "",
        "name": name if isinstance(name, str) and name else None,
        "published_at": format_iso(published_at) if published_at else None,
        "downloads": downloads,
        "notes": notes[:MAX_LATEST_NOTES],
        "truncated": len(notes) > MAX_LATEST_NOTES,
    }


def download_delta(previous, current, before, now):
    deltas = []
    for asset_id, (count, available_at) in current.items():
        if asset_id in previous:
            old_count = previous[asset_id]
            if count >= old_count:
                deltas.append(count - old_count)
        elif available_at is not None and before < available_at <= now:
            deltas.append(count)
    return sum(deltas) if deltas else None


def fetch_releases(fetch, owner, repo, token):
    releases = []
    for page in range(1, MAX_RELEASE_PAGES + 1):
        batch = fetch(
            f"/repos/{owner}/{repo}/releases?per_page={PER_PAGE}&page={page}", token
        )
        if not isinstance(batch, list):
            raise RuntimeError("Release 列表不可用")
        releases.extend(batch)
        if len(batch) < PER_PAGE:
            break
    return releases


def collect_metrics(plugins, token, fetch=None):
    """按仓库去重抓取，返回 (统计结果, 仓库组数, 成功仓库数)。

    逐项容错：某个仓库、某个插件的某一项抓不到，就跳过这一项、保留旧值，
    绝不让整轮统计失败——工作流一旦退出非零，data 分支就不会更新，热榜会停在旧数据上。
    """
    fetch = fetch or api_get
    groups = {}
    for plugin in plugins:
        plugin_id = plugin.get("id")
        repository = parse_repository(plugin.get("repository"))
        if not isinstance(plugin_id, str) or not plugin_id or repository is None:
            warning(f"跳过无效插件条目: {plugin_id!r}")
            continue
        key = tuple(part.lower() for part in repository)
        groups.setdefault(key, []).append(plugin)

    fresh = {}
    succeeded = 0
    for (owner, repo), entries in groups.items():
        try:
            repo_info = fetch(f"/repos/{owner}/{repo}", token)
            if not isinstance(repo_info, dict):
                warning(f"{owner}/{repo}: 仓库不存在或不可访问，保留旧统计")
                continue
            raw_stars = repo_info.get("stargazers_count")
            stars = raw_stars if isinstance(raw_stars, int) and raw_stars > 0 else 0
            releases = fetch_releases(fetch, owner, repo, token)
            repo_metrics = {}
            for plugin in entries:
                plugin_id = plugin["id"]
                try:
                    assets, released_at = plugin_assets(plugin_id, releases)
                except RuntimeError as exc:
                    # 单项失败只跳这一项：星标与兜底摘要照常更新，下载量沿用上次采样。
                    warning(f"{plugin_id}: 资产统计失败，本次跳过下载量: {exc}")
                    assets, released_at = None, None
                try:
                    latest = latest_release(plugin_id, releases)
                except RuntimeError as exc:
                    warning(f"{plugin_id}: 最新版本摘要失败，本次跳过: {exc}")
                    latest = None
                repo_metrics[plugin_id] = {
                    "metrics": {
                        "stars": stars,
                        "downloads": (
                            None if assets is None
                            else sum(count for count, _ in assets.values())
                        ),
                        "released_at": format_iso(released_at) if released_at else None,
                        "latest_release": latest,
                    },
                    "assets": assets,
                }
            fresh.update(repo_metrics)
            succeeded += 1
        except RateLimitError as exc:
            # 限流是全局的，后面的仓库同样拿不到，直接结束本轮收集；
            # 已收集到的仓库照常发布，没收集到的沿用旧快照。
            warning(f"{owner}/{repo}: {exc}，跳过剩余仓库")
            break
        except RuntimeError as exc:
            warning(f"{owner}/{repo}: 抓取失败，保留旧统计: {exc}")
    return fresh, len(groups), succeeded


def update_samples(repositories, fresh, previous, now):
    today = now.date()
    cutoff = (today - timedelta(days=LONG_WINDOW - 1)).isoformat()
    samples = {}
    for plugin_id, repository in repositories.items():
        sample = previous.get(plugin_id, {})
        if sample.get("repository") != repository:
            sample = {"repository": repository}
        daily = {
            day: count for day, count in sample.get("daily_downloads", {}).items()
            if cutoff <= day <= today.isoformat()
        }
        if plugin_id in fresh:
            entry = fresh[plugin_id]
            assets = entry["assets"]
            metrics = entry["metrics"]
            if assets is None:
                # 这一轮下载量没采到：保留旧的采样基线、资产快照与当日增量，
                # 只把确认拿到的星标、最新版本摘要刷上去。
                sample = {**sample, "repository": repository, "stars": metrics["stars"]}
                if metrics["latest_release"] is not None:
                    sample["latest_release"] = metrics["latest_release"]
                samples[plugin_id] = {**sample, "daily_downloads": daily}
                continue
            before = parse_iso(sample.get("sampled_at"))
            # 跨缺采日或过短采样间隔的差值不代表一天的下载量。
            if (before is not None and (today - before.date()).days == 1
                    and timedelta(hours=18) <= now - before <= timedelta(hours=30)):
                delta = download_delta(sample["assets"], assets, before, now)
                if delta is not None:
                    daily[today.isoformat()] = delta
            sample = {
                "repository": repository,
                "sampled_at": format_iso(now),
                "assets": {asset_id: count for asset_id, (count, _) in assets.items()},
                # 累计指标一并落盘，客户端可以直接读，不必再打 GitHub API 吃匿名限流。
                "stars": fresh[plugin_id]["metrics"]["stars"],
                "downloads": sum(count for count, _ in assets.values()),
                "latest_release": metrics["latest_release"],
            }
        samples[plugin_id] = {**sample, "daily_downloads": daily}
    return samples


def trend_scores(samples, today):
    signals = {}
    medians = {}
    for offset in range(LONG_WINDOW):
        day = (today - timedelta(days=offset)).isoformat()
        values = {
            plugin_id: math.log1p(sample["daily_downloads"][day])
            for plugin_id, sample in samples.items() if day in sample["daily_downloads"]
        }
        signals[offset] = values
        if values:
            medians[offset] = median(values.values())

    if not medians:
        # 冷启动（还没有跨天采样）：用已累计的下载量当一次性热度底数，让榜单第一天就能排序；
        # 第二天起采到 daily_downloads 后自然切回趋势分。
        cold = {}
        for plugin_id, sample in samples.items():
            total = sum(
                value for value in sample.get("assets", {}).values()
                if isinstance(value, int) and value > 0
            )
            cold[plugin_id] = round(math.log1p(total), 6) if total > 0 else None
        return cold
    fallback = median(value for day in signals.values() for value in day.values())
    scores = {}
    for plugin_id in samples:
        if not any(plugin_id in values for values in signals.values()):
            scores[plugin_id] = None
            continue
        daily = [signals[d].get(plugin_id, medians.get(d, fallback)) for d in range(LONG_WINDOW)]
        short_mean = sum(daily[:SHORT_WINDOW]) / SHORT_WINDOW
        long_mean = sum(daily) / LONG_WINDOW
        scores[plugin_id] = round(SHORT_WEIGHT * short_mean + (1 - SHORT_WEIGHT) * long_mean, 6)
    return scores


def period_bounds(now):
    """返回当前时段起点与其在一天内的序号：UTC 20:00 起每 6 小时一段，共 4 段。"""
    base = now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(hours=DAY_START_HOUR)
    if now < base:
        base -= timedelta(days=1)
    index = int((now - base).total_seconds() // PERIOD_SECONDS)
    return base + timedelta(seconds=index * PERIOD_SECONDS), index


def rotate(candidates, ordinal):
    """按时段序号轮转候选名单，保证每段的推荐位不同、且同一时段结果可复现。"""
    if not candidates:
        return []
    offset = (ordinal * RECOMMENDATION_SLOTS) % len(candidates)
    return candidates[offset:] + candidates[:offset]


def build_periods(scores, now):
    """生成当天剩余时段的推荐名单，以及每个插件在各时段的兜底优先级。"""
    start, index = period_bounds(now)
    remaining = PERIODS_PER_DAY - index
    ranked = sorted(
        (plugin_id for plugin_id, score in scores.items() if score is not None),
        key=lambda plugin_id: (-scores[plugin_id], plugin_id),
    )
    candidates = ranked[TREND_SIZE:]
    periods = []
    priorities = {plugin_id: [] for plugin_id in scores}
    for step in range(remaining):
        starts_at = start + timedelta(seconds=step * PERIOD_SECONDS)
        rotation = rotate(candidates, int(start.timestamp() // PERIOD_SECONDS) + step)
        # 门槛按「趋势位之外还有没有候选」算：只要候选池非空就启用推荐位，
        # 小库（例如只有十几个插件）也能排出按时段轮转的推荐名单。
        has_recommendations = len(ranked) > TREND_SIZE
        shown = rotation[:RECOMMENDATION_SLOTS] if has_recommendations else []
        periods.append({"starts_at": format_iso(starts_at), "recommendations": shown})
        # 候选不足时不展示推荐位，优先级也统一记 0，避免客户端拿不到名单却按优先级乱排。
        position = (
            {plugin_id: rank for rank, plugin_id in enumerate(rotation)}
            if has_recommendations else {}
        )
        for plugin_id in scores:
            rank = position.get(plugin_id)
            priorities[plugin_id].append(
                0 if rank is None else MAX_PRIORITY - rank * PRIORITY_STEP
            )
    return periods, priorities


def load_snapshot(path):
    """读上一轮的榜单快照，只关心对外字段。"""
    if not path.is_file():
        return {}
    try:
        document = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        warning(f"读取 {path.name} 失败，将整体重建: {exc}")
        return {}
    if not isinstance(document, dict) or document.get("schema_version") != SCHEMA_VERSION:
        return {}
    if not isinstance(document.get("plugins"), dict):
        warning(f"{path.name} 统计快照不完整，将重新采样")
        return {}
    return document


def load_samples(path):
    """读采样状态；文件不存在返回 None，存在但坏掉按空状态继续。"""
    if not path.is_file():
        return None
    try:
        document = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        warning(f"读取 {path.name} 失败，趋势重新累积: {exc}")
        return {}
    if not isinstance(document, dict) or document.get("schema_version") != SCHEMA_VERSION:
        return {}
    state = document.get("state")
    if not isinstance(state, dict) or not isinstance(state.get("samples"), dict):
        warning(f"{path.name} 统计状态不完整，趋势重新累积")
        return {}
    return state["samples"]


def load_previous(path, state_path):
    snapshot = load_snapshot(path)
    if not snapshot:
        return {}
    samples = load_samples(state_path)
    if samples is None:
        # 旧版把样本嵌在 stats.json 里，首次拆分时直接沿用，别把历史丢掉。
        embedded = snapshot.get("state")
        if isinstance(embedded, dict) and isinstance(embedded.get("samples"), dict):
            warning(f"未找到 {state_path.name}，沿用 {path.name} 内嵌的历史样本")
            samples = embedded["samples"]
        else:
            samples = {}
    return {
        "generated_at": snapshot.get("generated_at"),
        "plugins": snapshot.get("plugins", {}),
        "state": {"samples": samples},
    }


def write_atomic(path, document):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(f"{path.name}.tmp")
    temp.write_text(
        json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    os.replace(temp, path)


def load_plugins(index_path):
    try:
        index = json.loads(index_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        warning(f"读取 {index_path.name} 失败，本轮跳过: {exc}")
        return None
    plugins = index.get("plugins") if isinstance(index, dict) else None
    if not isinstance(plugins, list):
        warning(f"{index_path.name} 缺少 plugins 数组，本轮跳过")
        return None
    return plugins


def run(index_path, output_path, token, now=None, dry_run=False, fetch=None, state_path=None):
    plugins = load_plugins(index_path)
    if plugins is None:
        # 索引读不到不是这一轮的问题：跳过，让 data 分支保持原快照，热榜继续用旧数据。
        return 0
    if not plugins:
        warning("index.json 没有插件，跳过统计")
        return 0

    now = (now or datetime.now(timezone.utc)).astimezone(timezone.utc).replace(microsecond=0)
    start, _ = period_bounds(now)
    state_path = state_path or output_path.with_name(STATE_NAME)
    previous = load_previous(output_path, state_path)
    last_run = parse_iso(previous.get("generated_at"))
    if last_run is not None and last_run >= start:
        has_scores = any(
            entry.get("score") is not None
            for entry in previous.get("plugins", {}).values()
        )
        # 客户端要靠 stars/downloads 兜底，旧快照缺这两个字段时本时段也重算一次。
        missing_metrics = any(
            "stars" not in entry or "downloads" not in entry
            for entry in previous.get("plugins", {}).values()
        )
        if has_scores and not missing_metrics:
            print("本时段已有统计，保留现有名单")
            return 0
        # 冷启动快照（全部 score 为 null）不算定稿：再跑一次补采累计下载量，
        # 让热榜在首日也能排出来。
        print("本时段只有冷启动名单，重新采样")

    fresh, attempted, succeeded = collect_metrics(plugins, token, fetch)
    if succeeded == 0:
        if not previous:
            # 一个仓库都没抓到、也没有历史快照：发出去只会是一张空榜，不如让 data 分支保持原样。
            warning("本轮没有任何仓库抓取成功，且无历史快照可沿用，跳过发布")
            return 0
        # 全部抓取失败时照常发布：榜单与累计指标都沿用历史快照，热榜不受影响。
        warning("本轮没有任何仓库抓取成功，沿用历史快照里的累计指标继续发布")

    repositories = {
        plugin["id"]: "/".join(repository).lower()
        for plugin in plugins if isinstance(plugin.get("id"), str)
        and (repository := parse_repository(plugin.get("repository"))) is not None
    }
    previous_samples = previous.get("state", {}).get("samples", {})
    samples = update_samples(repositories, fresh, previous_samples, now)
    try:
        scores = trend_scores(samples, now.date())
        periods, priorities = build_periods(scores, now)
    except Exception as exc:
        # 排名算不出来不该拖倒整轮发布：先只更新累计指标，推荐位留空。
        warning(f"计算热榜失败，本轮只更新累计指标: {exc}")
        scores = {plugin_id: None for plugin_id in repositories}
        try:
            periods, priorities = build_periods(scores, now)
        except Exception as nested:
            warning(f"生成推荐位失败，本轮不带推荐: {nested}")
            periods, priorities = [], {plugin_id: [] for plugin_id in repositories}
    merged = {
        plugin_id: {
            "score": scores.get(plugin_id),
            "repository": repository,
            "recommendation": priorities.get(plugin_id, [0] * len(periods)),
            "stars": samples.get(plugin_id, {}).get("stars"),
            "downloads": samples.get(plugin_id, {}).get("downloads"),
            "latest_release": samples.get(plugin_id, {}).get("latest_release"),
        }
        for plugin_id, repository in repositories.items()
    }

    generated_at = format_iso(now)
    document = {
        "schema_version": SCHEMA_VERSION,
        "generated_at": generated_at,
        "plugins": merged,
        "periods": periods,
    }
    state_document = {
        "schema_version": SCHEMA_VERSION,
        "generated_at": generated_at,
        "state": {"samples": samples},
    }
    if dry_run:
        print(json.dumps(document, ensure_ascii=False, indent=2))
        return 0
    write_atomic(output_path, document)
    write_atomic(state_path, state_document)
    print(
        f"已更新 {output_path.name}: {len(merged)} 个插件，{len(periods)} 个时段；"
        f"采样状态写入 {state_path.name}"
    )
    return 0


def main():
    parser = argparse.ArgumentParser(description="生成插件趋势统计与按时段轮换的推荐名单")
    parser.add_argument("--index", type=Path, default=DEFAULT_INDEX)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument(
        "--state",
        type=Path,
        help=f"采样状态文件，默认与 --output 同目录的 {STATE_NAME}",
    )
    parser.add_argument("--token", default=os.environ.get("GITHUB_TOKEN"))
    parser.add_argument("--now", help="ISO 8601 时间，仅用于本地调试")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    now = None
    if args.now:
        now = parse_iso(args.now)
        if now is None:
            parser.error("--now 必须是 ISO 8601 时间")

    try:
        return run(args.index, args.output, args.token, now, args.dry_run, state_path=args.state)
    except Exception as exc:
        # 兜底：采集侧的任何意外都不让工作流退出非零。data 分支保持原快照，
        # 客户端继续用上一次发布的榜单，热榜不会因为一次抓取异常而停更。
        warning(f"本轮统计跳过，保留现有快照: {exc}")
        return 0


if __name__ == "__main__":
    sys.exit(main())
