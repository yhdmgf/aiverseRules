#!/usr/bin/env python3
"""校验 packages/ 下所有插件包的结构与清单。

与审核后端 upload.go 的 validateZip 保持同一套规则：拒绝可执行文件、
拒绝路径穿越、限制单文件与整包大小、plugin.json 必须合法。
"""

import json
import re
import sys
import zipfile
from pathlib import Path

PACKAGES_DIR = Path('packages')

# 禁止出现在包内的可执行/脚本扩展名
FORBIDDEN_EXT = {
    '.php', '.php3', '.php4', '.php5', '.phtml',
    '.exe', '.dll', '.so', '.dylib', '.bat', '.cmd', '.com', '.msi',
    '.sh', '.bash', '.zsh', '.fish', '.ps1', '.psm1',
    '.dex', '.apk', '.aab', '.jar', '.class', '.wasm',
    '.py', '.pyc', '.pyo', '.rb', '.pl', '.lua',
    '.node', '.o', '.a', '.lib',
}

MAX_FILE_SIZE = 2 * 1024 * 1024        # 单文件 2 MB
MAX_TOTAL_SIZE = 16 * 1024 * 1024      # 解压后整包 16 MB
MAX_FILES = 2000

ID_RE = re.compile(r'^[\w\u4e00-\u9fff-]{1,32}\.[\w\u4e00-\u9fff-]{1,32}$', re.UNICODE)
SEMVER_RE = re.compile(r'^\d+\.\d+\.\d+([-+][0-9A-Za-z.-]+)?$')

errors: list[str] = []


def check_entry_name(name: str, pkg: str) -> bool:
    """拒绝路径穿越与非法路径。"""
    if name.startswith('/') or '\\' in name:
        errors.append(f'{pkg}: 非法路径 {name!r}（绝对路径或反斜杠）')
        return False
    parts = name.split('/')
    if any(p in ('..', '.') for p in parts):
        errors.append(f'{pkg}: 路径穿越 {name!r}')
        return False
    if len(name) > 2 and name[1] == ':':
        errors.append(f'{pkg}: 非法盘符路径 {name!r}')
        return False
    return True


def validate_package(zip_path: Path) -> None:
    pkg = zip_path.name
    if not zip_path.name.endswith('.zip'):
        return

    try:
        zf = zipfile.ZipFile(zip_path)
    except zipfile.BadZipFile:
        errors.append(f'{pkg}: 不是有效的 zip')
        return

    with zf:
        infos = zf.infolist()
        if len(infos) > MAX_FILES:
            errors.append(f'{pkg}: 文件数 {len(infos)} 超过上限 {MAX_FILES}')

        total = 0
        has_manifest = False
        for info in infos:
            if info.is_dir():
                continue
            if not check_entry_name(info.filename, pkg):
                continue
            ext = Path(info.filename).suffix.lower()
            if ext in FORBIDDEN_EXT:
                errors.append(f'{pkg}: 含禁止的可执行文件 {info.filename}')
            if info.file_size > MAX_FILE_SIZE:
                errors.append(
                    f'{pkg}: {info.filename} 大小 {info.file_size} 超过单文件上限 {MAX_FILE_SIZE}'
                )
            total += info.file_size
            if info.filename == 'plugin.json':
                has_manifest = True

        if total > MAX_TOTAL_SIZE:
            errors.append(f'{pkg}: 解压后总大小 {total} 超过上限 {MAX_TOTAL_SIZE}')

        if not has_manifest:
            errors.append(f'{pkg}: 根目录缺少 plugin.json（不要多套一层目录）')
            return

        # 校验清单
        try:
            manifest = json.loads(zf.read('plugin.json').decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            errors.append(f'{pkg}: plugin.json 解析失败: {e}')
            return

        pid = manifest.get('id', '')
        if not isinstance(pid, str) or not ID_RE.match(pid):
            errors.append(f'{pkg}: plugin.json 的 id 非法: {pid!r}')
        elif not zip_path.name.startswith(f'{pid}_'):
            errors.append(f'{pkg}: 文件名应以 `{pid}_` 开头')

        publisher = manifest.get('publisher', '')
        if not isinstance(publisher, str) or not publisher:
            errors.append(f'{pkg}: plugin.json 缺少 publisher')
        elif isinstance(pid, str) and pid and publisher != pid.split('.')[0]:
            errors.append(
                f'{pkg}: publisher({publisher}) 必须与 id 第一段({pid.split(".")[0]}) 一致'
            )

        if manifest.get('manifestVersion') != 1:
            errors.append(f'{pkg}: manifestVersion 必须为 1')

        version = manifest.get('version', '')
        if not isinstance(version, str) or not SEMVER_RE.match(version):
            errors.append(f'{pkg}: version 不是合法 semver: {version!r}')

        runtime = manifest.get('runtime') or {}
        entry = runtime.get('entry', '') if isinstance(runtime, dict) else ''
        if entry:
            names = {i.filename for i in infos}
            if entry not in names:
                errors.append(f'{pkg}: runtime.entry({entry}) 在包内不存在')


def main() -> int:
    if not PACKAGES_DIR.is_dir():
        print('packages/ 不存在，跳过')
        return 0

    zips = sorted(PACKAGES_DIR.glob('*.zip'))
    if not zips:
        print('packages/ 下没有 zip，跳过')
        return 0

    for z in zips:
        validate_package(z)

    if errors:
        for e in errors:
            print(f'::error::{e}')
        print(f'\n共 {len(errors)} 处问题，涉及 {len(zips)} 个包')
        return 1

    print(f'全部 {len(zips)} 个插件包校验通过')
    return 0


if __name__ == '__main__':
    sys.exit(main())
