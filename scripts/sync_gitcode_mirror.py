#!/usr/bin/env python3
"""把本仓库与插件安装包同步到 GitCode 镜像仓库。

GitCode 仓库布局：
  index.json、README、schema、scripts 等仓库文件放在根目录；
  plugins/<plugin-id>/<version>/<plugin-id>_<version>.zip 存放插件包；
  icons/<plugin-id>/<原图标文件名> 存放插件商店图标；
  data/stats.json 存放从 GitHub data 分支同步的商店榜单。

规则：
  - 以 GitHub 仓库当前内容覆盖 GitCode 根目录文件，但始终保留 GitCode 上的 plugins/、icons/、data/；
  - 按 index.json 为每个插件补齐当前版本安装包，已有文件直接跳过；
  - 同时支持 package_url 直链插件和 GitHub Release 资产插件；
  - 同步每个插件索引里的 logo 图标文件；
  - 只新增、不删除，旧版本插件包会一直保留在各自目录中。
"""

import argparse
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

UA = "aiverse-gitcode-sync"
MAX_ARCHIVE_BYTES = 16 * 1024 * 1024
MAX_LOGO_BYTES = 1024 * 1024
GITHUB_RULES_OWNER = os.environ.get("GITHUB_RULES_OWNER", "yhdmgf")
GITHUB_RULES_REPO = os.environ.get("GITHUB_RULES_REPO", "aiverserules")
RETRYABLE_STATUS = {408, 425, 429, 500, 502, 503, 504}
REPOSITORY_RE = re.compile(r"^https://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)/?$")
SAFE_PATH_RE = re.compile(r"^[A-Za-z0-9._-]+$")

GITCODE_OWNER = os.environ.get("GITCODE_OWNER", "aiverse")
GITCODE_REPO = os.environ.get("GITCODE_REPO", "aiverserules")
GITCODE_BRANCH = os.environ.get("GITCODE_BRANCH", "main")
GITCODE_TOKEN = os.environ.get("GITCODE_TOKEN", "")
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "")


def sanitize(text: str) -> str:
    if GITCODE_TOKEN:
        text = text.replace(GITCODE_TOKEN, "***")
    return text


def run_git(args, cwd=None, check=True):
    result = subprocess.run(
        ["git", *args],
        cwd=str(cwd) if cwd else None,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if check and result.returncode != 0:
        raise RuntimeError(
            sanitize(
                f"git {' '.join(args)} 失败 ({result.returncode}):\n"
                f"{result.stdout}\n{result.stderr}"
            )
        )
    return result


def check_gitcode_token():
    """打印令牌对应账号，方便排查 403；不输出令牌本身。"""
    if not GITCODE_TOKEN:
        print("未设置 GITCODE_TOKEN，仅拉取公开仓库；推送会失败", file=sys.stderr)
        return
    request = urllib.request.Request(
        "https://api.gitcode.com/api/v5/user",
        headers={"Authorization": f"Bearer {GITCODE_TOKEN}", "User-Agent": UA},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))
        print(f"GitCode token 账号: {data.get('login') or data.get('name') or '未知'}")
    except urllib.error.HTTPError as exc:
        print(f"GitCode token 校验失败: HTTP {exc.code}", file=sys.stderr)
    except urllib.error.URLError as exc:
        print(f"GitCode token 校验失败: {exc.reason}", file=sys.stderr)


def gitcode_urls():
    web = f"https://gitcode.com/{GITCODE_OWNER}/{GITCODE_REPO}.git"
    auth = f"https://oauth2:{GITCODE_TOKEN}@gitcode.com/{GITCODE_OWNER}/{GITCODE_REPO}.git"
    return web, auth


def gitcode_auth_urls():
    """GitCode 的令牌和 OAuth 令牌在 HTTPS Git 里用的用户名不同，两种都试。"""
    return [
        f"https://oauth2:{GITCODE_TOKEN}@gitcode.com/{GITCODE_OWNER}/{GITCODE_REPO}.git",
        f"https://{GITCODE_OWNER}:{GITCODE_TOKEN}@gitcode.com/{GITCODE_OWNER}/{GITCODE_REPO}.git",
    ]


def prepare_gitcode_worktree(workdir: Path):
    if workdir.exists():
        shutil.rmtree(workdir)
    workdir.parent.mkdir(parents=True, exist_ok=True)
    web, auth = gitcode_urls()
    clone_url = auth if GITCODE_TOKEN else web
    try:
        run_git(
            [
                "clone",
                "--depth",
                "1",
                "--branch",
                GITCODE_BRANCH,
                clone_url,
                str(workdir),
            ]
        )
    except RuntimeError:
        # 空仓库或目标分支尚不存在时，初始化一个孤儿分支后直接推送。
        workdir.mkdir(parents=True, exist_ok=True)
        run_git(["init"], cwd=workdir)
        run_git(["checkout", "-B", GITCODE_BRANCH], cwd=workdir)
    # 不要把带 token 的地址留在 .git/config 里，推送时再显式传入。
    remotes = run_git(["remote"], cwd=workdir).stdout.split()
    if "origin" in remotes:
        run_git(["remote", "set-url", "origin", web], cwd=workdir)
    else:
        run_git(["remote", "add", "origin", web], cwd=workdir)


def overlay_repository(source: Path, workdir: Path):
    """用 GitHub 工作区文件覆盖 GitCode 根目录，保留 plugins/。"""
    for child in workdir.iterdir():
        if child.name in (".git", "plugins", "icons", "data"):
            continue
        if child.is_dir() and not child.is_symlink():
            shutil.rmtree(child)
        else:
            child.unlink()

    for child in source.iterdir():
        if child.name in (".git", "__pycache__", ".pytest_cache"):
            continue
        dst = workdir / child.name
        if child.is_dir():
            shutil.copytree(
                child,
                dst,
                dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".pytest_cache"),
            )
        else:
            shutil.copy2(child, dst)


def github_headers(url: str):
    headers = {"User-Agent": UA}
    if GITHUB_TOKEN and url.startswith("https://api.github.com/"):
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    return headers


def github_json(url: str):
    request = urllib.request.Request(url, headers=github_headers(url))
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def release_asset_url(plugin: dict) -> str:
    plugin_id = plugin["id"]
    version = plugin["version"]
    match = REPOSITORY_RE.fullmatch(plugin.get("repository") or "")
    if not match:
        raise RuntimeError(f"repository 不是 GitHub 仓库地址: {plugin.get('repository')!r}")
    owner, repo = match.groups()
    repo = repo.removesuffix(".git")
    releases = github_json(f"https://api.github.com/repos/{owner}/{repo}/releases?per_page=100")
    wanted = f"{plugin_id}_{version}.zip"
    for release in releases if isinstance(releases, list) else []:
        if release.get("draft"):
            continue
        for asset in release.get("assets", []):
            if asset.get("name") == wanted:
                url = asset.get("browser_download_url")
                if isinstance(url, str) and url.startswith("https://"):
                    return url
                raise RuntimeError(f"Release 资产 {wanted} 缺少合法下载地址")
    raise RuntimeError(f"仓库 {owner}/{repo} 未找到 Release 资产 {wanted}")


def resolve_package_url(plugin: dict) -> str:
    package_url = plugin.get("package_url")
    if package_url:
        if not isinstance(package_url, str) or not package_url.startswith("https://"):
            raise RuntimeError(f"package_url 非法: {package_url!r}")
        return package_url
    return release_asset_url(plugin)


def download_bytes(url: str, max_bytes: int = MAX_ARCHIVE_BYTES) -> bytes:
    request = urllib.request.Request(url, headers=github_headers(url))
    last_error = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                data = response.read(max_bytes + 1)
            if len(data) > max_bytes:
                raise RuntimeError(f"文件超过 {max_bytes // 1024} KiB 上限")
            return data
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in RETRYABLE_STATUS or attempt == 2:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
            last_error = exc
            if attempt == 2:
                raise
        time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"下载失败: {last_error}")


def verify_package(data: bytes, plugin_id: str, version: str):
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            manifest = json.loads(archive.read("plugin.json").decode("utf-8"))
    except Exception as exc:
        raise RuntimeError(f"安装包无法读取 plugin.json: {exc}") from exc
    if manifest.get("id") != plugin_id:
        raise RuntimeError(f"包内 id={manifest.get('id')!r} 与索引 {plugin_id!r} 不一致")
    if manifest.get("version") != version:
        raise RuntimeError(f"包内 version={manifest.get('version')!r} 与索引 {version!r} 不一致")


def sync_packages(index_path: Path, workdir: Path):
    index = json.loads(index_path.read_text(encoding="utf-8"))
    errors = []
    downloaded = 0
    skipped = 0

    for plugin in index.get("plugins", []):
        plugin_id = plugin.get("id")
        version = plugin.get("version")
        if not isinstance(plugin_id, str) or not isinstance(version, str):
            errors.append(f"{plugin_id!r}: 缺少 id 或 version，无法归档")
            continue
        if not SAFE_PATH_RE.fullmatch(plugin_id) or not SAFE_PATH_RE.fullmatch(version):
            errors.append(f"{plugin_id}: id/version 含非法路径字符，跳过")
            continue

        relative = Path("plugins") / plugin_id / version / f"{plugin_id}_{version}.zip"
        target = workdir / relative
        if target.is_file() and target.stat().st_size > 0:
            print(f"跳过已有: {relative}")
            skipped += 1
            continue

        try:
            url = resolve_package_url(plugin)
            data = download_bytes(url)
            verify_package(data, plugin_id, version)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            print(f"已下载: {relative} ({len(data)} bytes)")
            downloaded += 1
        except Exception as exc:
            message = f"{plugin_id} {version}: {exc}"
            print(f"失败: {message}", file=sys.stderr)
            errors.append(message)

    print(f"插件包处理完成：新增 {downloaded} 个，已存在 {skipped} 个，失败 {len(errors)} 个")
    return errors


def verify_logo(data: bytes, plugin_id: str):
    if not data:
        raise RuntimeError(f"{plugin_id} 图标为空")
    if len(data) > MAX_LOGO_BYTES:
        raise RuntimeError(f"{plugin_id} 图标超过 1 MiB")
    is_image = (
        data.startswith(b"\x89PNG\r\n\x1a\n")
        or data.startswith(b"\xff\xd8\xff")
        or data[:6] in (b"GIF87a", b"GIF89a")
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
        or data.lstrip().lower().startswith(b"<svg")
    )
    if not is_image:
        raise RuntimeError(f"{plugin_id} 图标不是有效图片")


def sync_icons(index_path: Path, workdir: Path):
    index = json.loads(index_path.read_text(encoding="utf-8"))
    errors = []
    downloaded = 0
    for plugin in index.get("plugins", []):
        plugin_id = plugin.get("id")
        logo = plugin.get("logo")
        if not isinstance(plugin_id, str) or not isinstance(logo, str) or not logo:
            continue
        if not SAFE_PATH_RE.fullmatch(plugin_id):
            errors.append(f"{plugin_id!r}: 插件 ID 含非法路径字符，跳过图标")
            continue
        if not logo.startswith("https://"):
            errors.append(f"{plugin_id}: logo 不是 https 地址，跳过")
            continue
        raw_path = urllib.parse.urlparse(logo).path.rstrip("/")
        file_name = urllib.parse.unquote(raw_path.rsplit("/", 1)[-1])
        if not file_name or not SAFE_PATH_RE.fullmatch(file_name):
            errors.append(f"{plugin_id}: 图标文件名非法 {file_name!r}")
            continue
        target = workdir / "icons" / plugin_id / file_name
        try:
            data = download_bytes(logo, max_bytes=MAX_LOGO_BYTES)
            verify_logo(data, plugin_id)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            print(f"已同步图标: icons/{plugin_id}/{file_name} ({len(data)} bytes)")
            downloaded += 1
        except Exception as exc:
            message = f"{plugin_id} 图标下载失败: {exc}"
            print(f"失败: {message}", file=sys.stderr)
            errors.append(message)
    print(f"图标处理完成：同步 {downloaded} 个，失败 {len(errors)} 个")
    return errors


def sync_stats(workdir: Path):
    url = f"https://raw.githubusercontent.com/{GITHUB_RULES_OWNER}/{GITHUB_RULES_REPO}/data/stats.json"
    target = workdir / "data" / "stats.json"
    try:
        data = download_bytes(url, max_bytes=2 * 1024 * 1024)
        parsed = json.loads(data.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise RuntimeError("stats.json 不是 JSON 对象")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        print(f"已同步商店榜单: data/stats.json ({len(data)} bytes)")
        return []
    except Exception as exc:
        message = f"商店榜单 stats.json 同步失败: {exc}"
        print(f"警告: {message}", file=sys.stderr)
        return [message]


def commit_and_push(workdir: Path):
    run_git(["config", "user.name", "yhdmgf"], cwd=workdir)
    run_git(["config", "user.email", "225713231+yhdmgf@users.noreply.github.com"], cwd=workdir)
    run_git(["config", "http.postBuffer", "524288000"], cwd=workdir)
    run_git(["add", "-A"], cwd=workdir)
    diff = run_git(["diff", "--cached", "--quiet"], cwd=workdir, check=False)
    if diff.returncode == 0:
        print("GitCode 仓库内容无变化，无需提交")
        return

    short_sha = os.environ.get("GITHUB_SHA", "")[:7]
    message = f"sync: 从 GitHub 同步 {short_sha}".strip()
    run_git(["commit", "-m", message], cwd=workdir)

    if not GITCODE_TOKEN:
        raise RuntimeError("缺少 GITCODE_TOKEN，无法推送")
    last_error = ""
    for attempt in range(3):
        for auth in gitcode_auth_urls():
            push = run_git(
                ["push", auth, f"HEAD:{GITCODE_BRANCH}"],
                cwd=workdir,
                check=False,
            )
            if push.returncode == 0:
                print(f"已推送到 GitCode: {GITCODE_OWNER}/{GITCODE_REPO} ({GITCODE_BRANCH})")
                return
            last_error = sanitize(push.stderr or push.stdout)
        if attempt < 2:
            print(f"推送失败，尝试第 {attempt + 2} 次: {last_error}", file=sys.stderr)
            run_git(["pull", "--rebase", "origin", GITCODE_BRANCH], cwd=workdir)
    raise RuntimeError(last_error)


def main(argv=None):
    parser = argparse.ArgumentParser(description="同步仓库与插件包到 GitCode")
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--workdir", type=Path, default=Path("/tmp/gitcode-aiverse-rules"))
    parser.add_argument("--no-push", action="store_true", help="只准备本地目录，不提交推送")
    args = parser.parse_args(argv)

    source = args.source.resolve()
    index_path = source / "index.json"
    if not index_path.is_file():
        raise RuntimeError(f"找不到索引文件: {index_path}")

    check_gitcode_token()
    prepare_gitcode_worktree(args.workdir)
    overlay_repository(source, args.workdir)
    errors = sync_packages(index_path, args.workdir)
    errors += sync_icons(index_path, args.workdir)
    errors += sync_stats(args.workdir)

    if not args.no_push:
        commit_and_push(args.workdir)
    if errors:
        print(f"有 {len(errors)} 项内容未能同步到 GitCode", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())