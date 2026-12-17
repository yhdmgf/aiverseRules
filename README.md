# AiVerse 插件索引

## 概述

本仓库是 AiVerse 的插件索引仓库，仅维护一个 `index.json`，用于描述商店里有哪些插件、各自从哪个仓库的哪个 Release 取包。

插件源码与安装包都不在本仓库。官方插件在 [yhdmgf/aiverse-plugins](https://github.com/yhdmgf/aiverse-plugins)，第三方插件由作者维护在自己的仓库；每个插件通过源码仓库的 Release 发布安装包，资产文件名固定为 `{id}_{version}.zip`。

插件开发 Skill 仓库：[yhdmgf/aiverse-plugin-skill](https://github.com/yhdmgf/aiverse-plugin-skill)。

## 插件源

在 AiVerse 的「插件 → 插件源」里粘贴下面这一条，即可订阅 aiverse 官方插件源：

```text
https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/index.json
```
## 客户端下载

AiVerse 安装包不在本仓库，去应用仓库的 Releases 取最新版：

- 最新版：<https://github.com/yhdmgf/AiVerse/releases/latest>
- 全部版本：<https://github.com/yhdmgf/AiVerse/releases>
- 官网下载页：<https://www.aivapp.cn/download>

装好 App 之后不需要手动下载任何压缩包，在「插件 → 商店」里点安装，App 会按 `index.json` 找到对应仓库的 Release 自己取。

## 仓库结构

```text
.
├── index.json
├── schema/
│   └── index.schema.json
├── scripts/
│   ├── validate_index.py
│   ├── test_validate_index.py
│   ├── sync_upstream.py
│   ├── test_sync_upstream.py
│   ├── update_stats.py
│   └── test_update_stats.py
└── .github/
    └── workflows/
        ├── validate-index.yml
        ├── sync-upstream.yml
        └── update-stats.yml
```

- `index.json`：插件索引的唯一数据文件。
- `schema/index.schema.json`：索引的 JSON Schema，供编辑器和校验工具检查格式。
- `scripts/validate_index.py`：本地与 CI 共用的校验脚本。
- `scripts/sync_upstream.py`：按上游商店索引同步版本，只升不降，写入前读包内清单校正仓库地址。
- `scripts/update_stats.py`：采集各插件仓库的 Star 与下载量，生成商店热榜快照（发布在 `data` 分支）。
- `.github/workflows/validate-index.yml`：推送到 `main` 或提交 PR 时自动校验。
- `.github/workflows/sync-upstream.yml`：每天 UTC 19:47（北京 03:47）从上游索引同步版本，校验通过后直接提交。
- `.github/workflows/update-stats.yml`：每天 UTC 20:47（北京 04:47）刷新热榜快照。

## 插件热榜数据

App 的商店「热榜」按 6 小时一段轮换，数据来自本仓库 `data` 分支根部的 `stats.json`，地址固定为：

```text
https://raw.githubusercontent.com/yhdmgf/aiverserules/data/stats.json
```

- 内容为 `schema_version: 3`，含各插件近期热度 `score`、源码仓库 `repository`，以及当天剩余时段的推荐名单 `periods[].recommendations`；
- 由 `update-stats.yml` 自动生成：先跑 `scripts/test_update_stats.py`，再执行 `scripts/update_stats.py`，把结果作为单独的快照提交推送到 `data` 分支（`data` 分支只有热榜文件，不随 `main` 变化）；
- `data` 分支根部是两个文件：`stats.json` 给客户端读（榜单、时段推荐、累计 Star 与下载量），`stats-state.json` 只给采集脚本读（每天/每段的历史采样，用来算增速）。历史样本单独存放，客户端下载的 `stats.json` 就不会随天数变大；
- 旧的单文件布局（样本嵌在 `stats.json` 的 `state` 里）会被自动迁移：首次运行发现没有 `stats-state.json` 时，直接沿用嵌入的历史样本，趋势不会从零重算；
- 首次运行会自行创建 `data` 分支；仓库没有该分支或没有 `stats.json` 时，App 只是不显示热榜，不影响商店列表正常使用；
- 本地预览：`GITHUB_TOKEN=... python3 scripts/update_stats.py --dry-run`（只打印对外快照，不写状态文件）；
- 想连状态一起写到别处：`--output stats.json --state stats-state.json`，`--state` 默认与 `--output` 同目录。

## 索引格式

### 顶层字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `schema_version` | integer | 是 | 索引格式版本，当前固定为 `1` |
| `plugins` | array | 是 | 插件条目列表 |

### `plugins[]` 字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 插件唯一标识，必须与包内 `plugin.json` 的 `id` 一致，格式为 `发布者.插件名` |
| `name` | string \| object | 是 | 插件展示名称，可写成字符串或语言映射 |
| `description` | string \| object | 是 | 插件简介，可写成字符串或语言映射 |
| `author` | string | 是 | 发布者标识，必须与包内 `plugin.json` 的 `publisher` 一致 |
| `repository` | string | 是 | 插件源码仓库，必须为 GitHub 仓库地址；多个插件可以填写同一个仓库 |
| `logo` | string | 否 | 插件图标地址，必须为 https URL |
| `homepage` | string | 否 | 项目主页地址，必须为 https URL |
| `license` | string | 否 | 许可证标识，例如 `MIT` |
| `tags` | array | 否 | 分类标签；填写时 1–4 个且不可重复 |
| `version` | string | 否 | 当前版本，SemVer，不能以 `v` 开头；未填写时默认最新版 |
| `min_plugin_api_version` | string | 否 | 最低插件接口版本，SemVer 格式 |

`tags` 可选值：

`provider`、`tool`、`skill`、`agent`、`mcp`、`ui`、`integration`、`editor`、`other`。

### 本地化文本

`name` 与 `description` 可写成单一字符串，也可写成语言标签到文本的映射（可含 `default` 键）：

```json
{ "default": "Demo Kit", "zh-CN": "演示套件" }
```

取值顺序：完整标签（`zh-CN`）→ 语言部分（`zh`）→ `default` → `en` → 第一项。标签统一小写、`-` 分隔。
## Release 规范

- 资产文件名为 `{id}_{version}.zip`，zip 根目录直接是 `plugin.json`；
- 同一个仓库可以同时发布多个插件资产，App 会按 `id` + `version` 匹配资产名；
- 发新版就是打一个新 tag 建 Release，索引里的 `version` 跟着改。

## 维护约定

- 一个插件对应 `plugins` 数组中的一个对象；多个对象可以共享同一个 `repository`。
- 新增插件时将条目追加到 `plugins` 数组末尾；更新时保留原有 `id`。
- 提交 PR 后工作流会自动校验：索引格式、`id` 唯一性、仓库归属、Release 资产是否存在、包内 `plugin.json` 的 `id` / `version` / `publisher` / `repository` 与索引是否一致。直链条目（`package_url`）同样比对 `repository`，不一致直接报错——客户端安装时会比对这两处，不一致即拒绝安装。
- 上游版本同步：`GITHUB_TOKEN=... python3 scripts/sync_upstream.py --dry-run` 先看差异，`--apply` 写回；默认只更新已有条目，加 `--add-new` 才补充上游独有的插件。
- 删除插件或更换源码仓库地址时，PR 作者必须是原仓库的个人所有者。
- 推送到 `main` 或手动触发工作流时，执行全量索引校验。
- 提交前可本地跑：`python3 -m pip install jsonschema`，然后 `GITHUB_TOKEN=... python3 scripts/validate_index.py`。
