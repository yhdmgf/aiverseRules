#!/usr/bin/env python3
"""校验 sources/ 下每个插件源码目录。

源码目录是给人看的，规则比插件包宽松：只要求 plugin.json 合法、
不含可执行文件、体积合理。同时检查 sources/ 与 packages/ 的一致性。
"""

import json
import re
import sys
from pathlib import Path

SOURCES_DIR = Path('sources')
PACKAGES_DIR = Path('packages')

FORBIDDEN_EXT = {
    '.php', '.exe', '.dll', '.so', '.dylib', '.bat', '.cmd', '.com', '.msi',
    '.sh', '.bash', '.zsh', '.fish', '.ps1', '.dex', '.apk', '.aab',
    '.jar', '.class', '.wasm', '.pyc', '.pyo', '.node', '.o', '.a', '.lib',
}

MAX_FILE_SIZE = 2 * 1024 * 1024
MAX_TOTAL_SIZE = 16 * 1024 * 1024

ID_RE = re.compile(r'^[\w\u4e00-\u9fff-]{1,32}\.[\w\u4e00-\u9fff-]{1,32}$', re.UNICODE)
SEMVER_RE = re.compile(r'^\d+\.\d+\.\d+([-+][0-9A-Za-z.-]+)?$')

errors: list[str] = []


def validate_source_dir(plugin_dir: Path) -> None:
    pid_dir = plugin_dir.name
    manifest_path = plugin_dir / 'plugin.json'

    if not manifest_path.is_file():
        errors.append(f'sources/{pid_dir}: 缺少 plugin.json')
        return

    try:
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        errors.append(f'sources/{pid_dir}: plugin.json 解析失败: {e}')
        return

    pid = manifest.get('id', '')
    if not isinstance(pid, str) or not ID_RE.match(pid):
        errors.append(f'sources/{pid_dir}: plugin.json 的 id 非法: {pid!r}')
    elif pid != pid_dir:
        errors.append(f'sources/{pid_dir}: 目录名必须等于插件 id({pid})')

    publisher = manifest.get('publisher', '')
    if not isinstance(publisher, str) or not publisher:
        errors.append(f'sources/{pid_dir}: plugin.json 缺少 publisher')
    elif isinstance(pid, str) and pid and publisher != pid.split('.')[0]:
        errors.append(
            f'sources/{pid_dir}: publisher({publisher}) 必须与 id 第一段({pid.split(".")[0]}) 一致'
        )

    if manifest.get('manifestVersion') != 1:
        errors.append(f'sources/{pid_dir}: manifestVersion 必须为 1')

    version = manifest.get('version', '')
    if not isinstance(version, str) or not SEMVER_RE.match(version):
        errors.append(f'sources/{pid_dir}: version 不是合法 semver: {version!r}')

    # 遍历文件：禁止可执行、限制体积
    total = 0
    names = set()
    for f in plugin_dir.rglob('*'):
        if not f.is_file():
            continue
        rel = f.relative_to(plugin_dir).as_posix()
        names.add(rel)
        if f.suffix.lower() in FORBIDDEN_EXT:
            errors.append(f'sources/{pid_dir}/{rel}: 禁止的可执行文件')
        size = f.stat().st_size
        if size > MAX_FILE_SIZE:
            errors.append(f'sources/{pid_dir}/{rel}: 大小 {size} 超过单文件上限 {MAX_FILE_SIZE}')
        total += size
    if total > MAX_TOTAL_SIZE:
        errors.append(f'sources/{pid_dir}: 总大小 {total} 超过上限 {MAX_TOTAL_SIZE}')

    runtime = manifest.get('runtime') or {}
    entry = runtime.get('entry', '') if isinstance(runtime, dict) else ''
    if entry and entry not in names:
        errors.append(f'sources/{pid_dir}: runtime.entry({entry}) 在目录内不存在')

    # 与 packages/ 的一致性：源码版本应能找到对应包
    if isinstance(pid, str) and pid and isinstance(version, str) and version:
        expected = PACKAGES_DIR / f'{pid}_{version}.zip'
        if PACKAGES_DIR.is_dir() and not expected.is_file():
            errors.append(
                f'sources/{pid_dir}: 找不到对应插件包 {expected.as_posix()}'
                f'（源码 version={version} 应与包一致）'
            )


def main() -> int:
    if not SOURCES_DIR.is_dir():
        print('sources/ 不存在，跳过')
        return 0

    dirs = sorted(d for d in SOURCES_DIR.iterdir() if d.is_dir())
    if not dirs:
        print('sources/ 下没有插件目录，跳过')
        return 0

    for d in dirs:
        validate_source_dir(d)

    if errors:
        for e in errors:
            print(f'::error::{e}')
        print(f'\n共 {len(errors)} 处问题，涉及 {len(dirs)} 个源码目录')
        return 1

    print(f'全部 {len(dirs)} 个源码目录校验通过')
    return 0


if __name__ == '__main__':
    sys.exit(main())
