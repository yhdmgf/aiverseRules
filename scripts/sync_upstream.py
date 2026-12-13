#!/usr/bin/env python3
"""按上游商店索引同步本仓库的 index.json。

规则：同一个插件 ID 只以上游为准，且仅在上游版本更高时更新；本地没有的条目按上游补进来。
写入前会下载器对应的安装包读 plugin.json，用包内 id / version / repository 校正条目——
客户端安装时比对索引与包内仓库，不一致会直接拒绝，索引不能凭上游文本照抄。

只增不删：本地手工下架或改过的条目不会被本脚本移除；同版本但文案不同也不动。
"""

import argparse
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INDEX = ROOT / "index.json"
API = "https://api.github.com"
USER_AGENT = "aiverse-index-sync"
MAX_ARCHIVE_BYTES = 16 * 1024 * 1024

# 上游索引：jieapi 聚合商店，收录 AiCode 生态里较活跃的插件。
DEFAULT_UPSTREAMS = (
    "https://raw.githubusercontent.com/jieapi/AiCode-Plugins-Store/main/index.json",
)

SEMVER = re.compile(
    r"^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)"
    r"(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$"
)
REPOSITORY = re.compile(r"^https://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)/?$")

# 索引里允许出现的字段，顺序与现有文件一致，保证 diff 只落在改动的行上。
FIELDS = (
    "id",
    "name",
    "description",
    "author",
    "repository",
    "package_url",
    "logo",
    "homepage",
    "license",
    "tags",
    "version",
    "min_plugin_api_version",
)


class SkipEntry(Exception):
    """上游条目无法安全采纳：包读不到、包内 id/版本对不上等。"""


def semver_key(version):
    match = SEMVER.match(version or "")
    if not match:
        return (0, 0, 0, 0, ())
    major, minor, patch, prerelease, _ = match.groups()
    if prerelease is None:
        return (int(major), int(minor), int(patch), 1, ())
    identifiers = tuple(
        (0, int(part)) if part.isdigit() else (1, part) for part in prerelease.split(".")
    )
    return (int(major), int(minor), int(patch), 0, identifiers)


def is_newer(upstream_version, current_version):
    return semver_key(upstream_version) > semver_key(current_version)


def pick_fields(entry):
    return {key: entry[key] for key in FIELDS if key in entry}


def github_repository(url):
    match = REPOSITORY.fullmatch(url or "")
    return url if match else None


def api_headers(token):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": USER_AGENT,
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def fetch_json(url, token=None):
    headers = {"User-Agent": USER_AGENT}
    if token and "github.com" in url:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def api_get(path, token=None):
    request = urllib.request.Request(f"{API}{path}", headers=api_headers(token))
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise SkipEntry(f"GitHub API 返回 HTTP {exc.code}: {path}") from exc


def download(url, token=None):
    headers = {"User-Agent": USER_AGENT}
    if token and "github.com" in url:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            data = response.read(MAX_ARCHIVE_BYTES + 1)
    except urllib.error.HTTPError as exc:
        raise SkipEntry(f"下载失败 HTTP {exc.code}: {url}") from exc
    except urllib.error.URLError as exc:
        raise SkipEntry(f"下载失败: {url}: {exc.reason}") from exc
    if len(data) > MAX_ARCHIVE_BYTES:
        raise SkipEntry(f"安装包超过 16 MiB: {url}")
    return data


def read_manifest(data, label):
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            return json.loads(archive.read("plugin.json").decode("utf-8"))
    except (KeyError, zipfile.BadZipFile, json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise SkipEntry(f"{label}: 读包内 plugin.json 失败: {exc}") from exc


def release_asset_url(entry, token):
    repository = REPOSITORY.fullmatch(entry.get("repository") or "")
    if not repository:
        raise SkipEntry("repository 不是 GitHub 仓库地址，无法定位 Release 资产")
    owner, repo = repository.groups()
    repo = repo.removesuffix(".git")
    wanted = f"{entry['id']}_{entry['version']}.zip"
    releases = api_get(f"/repos/{owner}/{repo}/releases?per_page=100", token)
    for release in releases if isinstance(releases, list) else []:
        if release.get("draft"):
            continue
        for asset in release.get("assets", []):
            if asset.get("name") == wanted:
                return asset.get("browser_download_url")
    raise SkipEntry(f"仓库 {owner}/{repo} 没有 Release 资产 {wanted}")


def fetch_manifest(entry, token):
    """读上游条目对应的安装包清单；直链条目先看 package_url，其余走 Release。"""
    url = entry.get("package_url") or release_asset_url(entry, token)
    if not isinstance(url, str) or not url.startswith("https://"):
        raise SkipEntry(f"安装包地址非法: {url!r}")
    return read_manifest(download(url, token), entry["id"])


def build_entry(entry, manifest):
    """以上游条目为底，用包内清单校正身份字段。"""
    adopted = pick_fields(entry)
    manifest_id = manifest.get("id")
    manifest_version = manifest.get("version")
    if manifest_id != entry["id"]:
        raise SkipEntry(f"包内 id 为 {manifest_id!r}，与条目 {entry['id']!r} 不一致")
    if manifest_version != entry["version"]:
        raise SkipEntry(
            f"包内 version 为 {manifest_version!r}，与条目 {entry['version']!r} 不一致"
        )
    manifest_repository = github_repository(manifest.get("repository"))
    if manifest_repository:
        # 客户端只认包内仓库，索引照抄上游的镜像地址会被判为「登记不一致」。
        adopted["repository"] = manifest_repository
    return adopted


def sync(index, upstream_plugins, add_new, token, log=print):
    by_id = {plugin["id"]: plugin for plugin in index["plugins"]}
    changed = []
    for entry in upstream_plugins:
        plugin_id = entry.get("id")
        if not isinstance(plugin_id, str) or not plugin_id:
            continue
        current = by_id.get(plugin_id)
        if current is None and not add_new:
            continue
        if current is not None and not is_newer(entry.get("version"), current.get("version")):
            continue
        try:
            manifest = fetch_manifest(entry, token)
            adopted = build_entry(entry, manifest)
        except SkipEntry as exc:
            log(f"跳过 {plugin_id}: {exc}")
            continue
        if current is None:
            index["plugins"].append(adopted)
            changed.append(f"新增 {plugin_id} {adopted['version']}")
        else:
            index["plugins"][index["plugins"].index(current)] = adopted
            changed.append(f"更新 {plugin_id} {current.get('version')} → {adopted['version']}")
        by_id[plugin_id] = adopted
    return changed


def load_upstreams(urls, token, log=print):
    plugins = {}
    for url in urls:
        try:
            payload = fetch_json(url, token)
        except (urllib.error.URLError, json.JSONDecodeError) as exc:
            log(f"读取上游索引失败，跳过: {url}: {exc}")
            continue
        items = payload.get("plugins") if isinstance(payload, dict) else None
        if not isinstance(items, list):
            log(f"上游索引格式不对，跳过: {url}")
            continue
        for entry in items:
            if isinstance(entry, dict) and isinstance(entry.get("id"), str):
                plugins.setdefault(entry["id"], entry)
    return list(plugins.values())


def main(argv):
    parser = argparse.ArgumentParser(description="按上游商店索引同步本仓库 index.json")
    parser.add_argument("--index", type=Path, default=DEFAULT_INDEX)
    parser.add_argument(
        "--upstream",
        action="append",
        dest="upstreams",
        help="上游 index.json 地址，可重复；缺省用内置的 jieapi 聚合商店",
    )
    parser.add_argument(
        "--add-new", action="store_true", help="把上游独有的插件也补进来（默认只更新已有条目）"
    )
    parser.add_argument("--dry-run", action="store_true", help="只打印差异，不写文件")
    parser.add_argument("--apply", action="store_true", help="写回 index.json")
    args = parser.parse_args(argv)
    if not args.apply and not args.dry_run:
        parser.error("请显式指定 --apply 或 --dry-run")

    token = os.environ.get("GITHUB_TOKEN")
    index = json.loads(args.index.read_text(encoding="utf-8"))
    upstreams = load_upstreams(args.upstreams or DEFAULT_UPSTREAMS, token)
    print(f"上游条目 {len(upstreams)} 条")
    changed = sync(
        index,
        upstreams,
        add_new=args.add_new,
        token=token,
    )
    for line in changed:
        print(line)
    if args.apply and changed:
        args.index.write_text(
            json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        print(f"已写入 {args.index}（{len(changed)} 条）")
    elif not changed:
        print("索引已是最新")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
