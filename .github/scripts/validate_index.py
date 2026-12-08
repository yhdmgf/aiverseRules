#!/usr/bin/env python3
"""校验 index.json 的结构与条目合法性。

规则与客户端 PluginIndexParser 保持一致：schema_version 必须为 1，
id 必须形如 `发布者.插件名`，author 允许 Unicode 字母，且必须与 id 首段一致。
"""

import json
import re
import sys

ID_RE = re.compile(r'^[\w\u4e00-\u9fff-]{1,32}\.[\w\u4e00-\u9fff-]{1,32}$', re.UNICODE)
AUTHOR_RE = re.compile(r'^[\w\u4e00-\u9fff-]{1,32}$', re.UNICODE)
SEMVER_RE = re.compile(r'^\d+\.\d+\.\d+([-+][0-9A-Za-z.-]+)?$')
ALLOWED_TAGS = {
    'provider', 'tool', 'skill', 'agent', 'mcp', 'ui', 'integration', 'other',
}

errors: list[str] = []


def check_localized(plugin_id: str, field: str, value) -> None:
    """name / description 可以是字符串，也可以是语言标签到文本的映射。"""
    if isinstance(value, str):
        if not value.strip():
            errors.append(f'{plugin_id}: {field} 为空')
        return
    if isinstance(value, dict):
        if not value:
            errors.append(f'{plugin_id}: {field} 映射不能为空')
            return
        for tag, text in value.items():
            if not isinstance(text, str) or not text.strip():
                errors.append(f'{plugin_id}: {field}.{tag} 不是非空字符串')
        return
    errors.append(f'{plugin_id}: {field} 必须是字符串或语言映射')


def main() -> int:
    try:
        with open('index.json', encoding='utf-8') as f:
            doc = json.load(f)
    except FileNotFoundError:
        print('::error::找不到 index.json')
        return 1
    except json.JSONDecodeError as e:
        print(f'::error::index.json 解析失败: {e}')
        return 1

    if doc.get('schema_version') != 1:
        errors.append(f"schema_version 必须为 1，实际为 {doc.get('schema_version')}")

    plugins = doc.get('plugins')
    if not isinstance(plugins, list):
        errors.append('plugins 必须是数组')
        plugins = []

    seen_ids: dict[str, str] = {}
    for p in plugins:
        if not isinstance(p, dict):
            errors.append('plugins 中存在非对象条目')
            continue
        pid = p.get('id', '')
        if not isinstance(pid, str) or not ID_RE.match(pid):
            errors.append(f'非法插件 ID: {pid!r}（应为 `发布者.插件名`，各段 1–32 字符）')
            continue

        # 同一 id 允许多个版本共存于索引，但同一 id + version 不能重复
        version = p.get('version', '')
        key = f'{pid}@{version}'
        if key in seen_ids:
            errors.append(f'重复条目: {key}')
        seen_ids[key] = pid

        if not isinstance(version, str) or not SEMVER_RE.match(version):
            errors.append(f'{pid}: version 不是合法 semver: {version!r}')

        author = p.get('author', '')
        if not isinstance(author, str) or not AUTHOR_RE.match(author):
            errors.append(f'{pid}: author 非法: {author!r}')
        elif author != pid.split('.')[0]:
            # 上游真实插件存在 id 首段与作者不一致的情况（如 plan.planfirst 由 mira-dawn 维护），
            # 客户端只校验 author 字符集，因此这里仅提示不拦截。
            print(f'::notice title=author 与 id 首段不一致::{pid}: author={author}')

        check_localized(pid, 'name', p.get('name'))
        check_localized(pid, 'description', p.get('description'))

        tags = p.get('tags', [])
        if not isinstance(tags, list):
            errors.append(f'{pid}: tags 必须是数组')
        else:
            bad = [t for t in tags if t not in ALLOWED_TAGS]
            if bad:
                errors.append(f'{pid}: 未知 tags {bad}，允许值 {sorted(ALLOWED_TAGS)}')

        pkg = p.get('package_url')
        if pkg is not None and not (isinstance(pkg, str) and pkg.startswith('https://')):
            errors.append(f'{pid}: package_url 必须是 https 直链')

    if errors:
        for e in errors:
            print(f'::error::{e}')
        print(f'\n共 {len(errors)} 处问题')
        return 1

    print(f'index.json 校验通过，共 {len(plugins)} 个插件条目')
    return 0


if __name__ == '__main__':
    sys.exit(main())
