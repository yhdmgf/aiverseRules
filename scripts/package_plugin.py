#!/usr/bin/env python3
"""把 sources/<插件目录> 打成商店认的 zip。

用法：
    python3 scripts/package_plugin.py                # 打包 sources 下全部插件
    python3 scripts/package_plugin.py aiverse.gateway   # 按目录名或插件 id 打一个

规则与上游 AiCode 插件仓一致：只收 plugin.json 里引用到的相对路径（外加 plugin.json 本身），
不整目录塞 dist/、node_modules/ 之类；zip 根目录直接是 plugin.json。
产物：.artifacts/<id>_<version>.zip
"""

from __future__ import annotations

import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "sources"
OUTPUT = ROOT / ".artifacts"


def is_relative_path(value: str) -> bool:
    if not value or value.startswith("/") or "://" in value:
        return False
    parts = value.replace("\\", "/").split("/")
    return not any(part in ("", ".", "..") for part in parts)


def collect_strings(value, out: set[str]) -> None:
    if isinstance(value, str):
        out.add(value)
    elif isinstance(value, list):
        for item in value:
            collect_strings(item, out)
    elif isinstance(value, dict):
        for item in value.values():
            collect_strings(item, out)


SKIP_DIRS = {"node_modules", ".git", ".github", "__pycache__", ".artifacts", ".cache"}
SKIP_FILES = {".DS_Store", "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "README.md"}


def collect_files(plugin_dir: Path) -> list[Path]:
    """整目录打包：dist/lib 里的动态加载文件、assets 之类不会被 plugin.json 引用，
    只按清单收集会漏，所以除开发垃圾外全收。"""
    files: list[Path] = []
    for path in sorted(plugin_dir.rglob("*")):
        if any(part in SKIP_DIRS for part in path.relative_to(plugin_dir).parts):
            continue
        if path.is_symlink():
            raise SystemExit(f"不支持符号链接: {path}")
        if path.is_file() and path.name not in SKIP_FILES:
            files.append(path)
    return files


def zip_plugin(plugin_dir: Path) -> Path:
    manifest = json.loads((plugin_dir / "plugin.json").read_text(encoding="utf-8"))
    plugin_id = manifest["id"]
    version = manifest["version"]
    target = OUTPUT / f"{plugin_id}_{version}.zip"
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        target.unlink()

    files = collect_files(plugin_dir)
    if not files:
        raise SystemExit(f"{plugin_dir.name}: 没有可打包的文件")
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for candidate in files:
            archive.write(candidate, candidate.relative_to(plugin_dir).as_posix())

    print(f"打包 {plugin_dir.name} -> {target.relative_to(ROOT)}（{len(files)} 个文件）")
    return target


def main(argv: list[str]) -> int:
    if not SOURCES.is_dir():
        raise SystemExit("找不到 sources/ 目录")

    wanted = set(argv)
    plugins = []
    for plugin_dir in sorted(p for p in SOURCES.iterdir() if p.is_dir()):
        manifest_file = plugin_dir / "plugin.json"
        if not manifest_file.is_file():
            continue
        manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
        if wanted and plugin_dir.name not in wanted and manifest.get("id") not in wanted:
            continue
        plugins.append(plugin_dir)

    if not plugins:
        raise SystemExit("没有找到可打包的插件: " + ", ".join(argv) if wanted else "没有找到可打包的插件")

    for plugin_dir in plugins:
        zip_plugin(plugin_dir)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
