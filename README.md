<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

# AiVerse 插件商店仓库

本仓库是 [AiVerse](https://github.com/yhdmgf/AiVerse) 的**插件商店索引**，与 AiCode 插件商店（`jieapi/AiCode-Plugins-Store`）保持同一套格式：仓库里只有一份 `index.json`，**不托管插件包本身**——插件包由各插件自己的 GitHub 仓库以 Release 资产的形式发布。

## 安装方式

在 AiVerse 的**插件商店**页 → 右上角**添加来源** → 填入：

```
https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/index.json
```

即可浏览并安装本仓库收录的插件。安装前会展示插件声明的能力，确认后启用。

## 第三方插件仓库

除本仓库外，也可在插件商店里添加以下第三方来源，浏览更多插件：

- [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) — liulei92 维护的第三方插件集合，6 个插件已收录进本索引（见下表），不用另加来源；他仓库的完整索引：`https://raw.githubusercontent.com/liulei92/aiverse-plugins/main/index.json`

## 仓库结构

```
aiverseRules/
├── index.json          # 插件索引：id / 名称 / 简介 / 作者 / 仓库 / 版本 / 分类
├── schema/
│   └── index.schema.json
├── scripts/
│   ├── validate_index.py        # PR 校验：schema、Release 资产、包内清单一致性
│   ├── test_validate_index.py   # 校验脚本自身的单测
│   └── package_plugin.py        # 把 sources/<插件> 打成 {id}_{version}.zip
├── icons/              # 商店展示用图标，文件名 {id}.png
├── sources/            # 本仓库自维护插件的源码（作者归档用，客户端不读取）
└── .github/workflows/
    ├── validate-index.yml       # PR 改 index.json 时校验
    ├── release-plugin.yml       # 推 plugin/** tag 时打包并发 Release
    └── mirror-gitcode.yml
```

插件**包**不在本仓库里（不再提交 zip）。每条索引条目的 `repository` 指向插件自己的仓库，`version` 指定版本；客户端去那个仓库的 **Releases** 里找名为 `{id}_{version}.zip` 的资产。

本仓库自维护插件的发版：改 `sources/<插件>/plugin.json` 的 `version` → 提交 → 打 tag `plugin/<插件id>/<版本>` 并推上去，`release-plugin.yml` 会自动打包成 `{id}_{version}.zip` 挂到 Releases；**不发 tag 就不会有 Release**，只 push 代码只是源码更新。

`sources/` 只在仓库里保留本仓库自维护插件（`aiverse.*`、`bigorange.github-mcp`）的源码，方便改代码和发新版本；它不是商店安装用的东西，客户端完全不读。

## 收录的插件

| 插件 | 作者 | 仓库 |
|---|---|---|
| `aiverse.dev-tools` 开发工具 | aiverse | 本仓库 Releases |
| `aiverse.background-approval` 后台审批 | aiverse | 本仓库 Releases |
| `aiverse.gateway` 小浣熊网关 | aiverse | 本仓库 Releases |
| `aiverse.env-deps` 环境依赖查看器 | aiverse | 本仓库 Releases |
| `aiverse.scientific-mode` 破甲 | aiverse | 本仓库 Releases |
| `aiverse.doubao-gateway` 豆包网页网关 | aiverse | 本仓库 Releases |
| `bigorange.github-mcp` GitHub MCP | bigorange | 本仓库 Releases |
| `jieapi.vue-language` Vue 高亮 | jieapi | [jieapi/aicode-plugins](https://github.com/jieapi/aicode-plugins) |
| `jieapi.lm-fingerprint` 模型指纹检测 | jieapi | [jieapi/aicode-plugins](https://github.com/jieapi/aicode-plugins) |
| `lcs.mcp-market` MCP 市场 | lcs | [Hakusho1dhsj/wuziqi](https://github.com/Hakusho1dhsj/wuziqi) |
| `wxichen.dsh-pet` AiCode 桌宠 | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `wxichen.yunget` 云取网盘 | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `wxichen.imbridge` QQ 机器人桥接 | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `plan.planfirst` 先问后做 | mira-dawn | [Mira-dawn/CE](https://github.com/Mira-dawn/CE) |
| `liulei92.clip` 剪贴板助手 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.dumate-gateway` 百度搭子网关 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.gpt-gateway` GPT 网关 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.teleai-gateway` 电信网关 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.sv-parser` 流式变体解析 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.purge-lab` 清理实验室 | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |

## 上架流程

插件的包发布在**插件自己的仓库**里，本仓库只登记一条索引。两步：

### 一、在自己的插件仓库发 Release

1. 把插件目录打成 `{插件id}_{版本}.zip`，**zip 根目录直接是 `plugin.json`**（不要多套一层目录）。
2. 在插件仓库新建 Release，把 zip 作为资产上传，资产名必须完全等于 `{插件id}_{版本}.zip`，例如 `wxichen.yunget_1.6.1.zip`。
3. `plugin.json` 里的 `repository` 必须写成这个插件仓库的地址。

### 二、给本仓库提 PR 改 `index.json`

在 `plugins` 数组**末尾**追加一条（`schema_version` 保持 `1`）：

```json
{
  "id": "wxichen.demo",
  "name": { "default": "Demo", "zh-CN": "示例插件" },
  "description": { "default": "What it does", "zh-CN": "插件用途" },
  "author": "wxichen",
  "repository": "https://github.com/wxichen/aicode-plugins",
  "license": "MIT",
  "tags": ["tool"],
  "version": "1.0.0",
  "min_plugin_api_version": "1.0.0",
  "logo": "https://raw.githubusercontent.com/wxichen/aicode-plugins/main/demo/assets/icon.png"
}
```

字段说明：

- 必填：`id`、`name`、`description`、`author`、`repository`。
- `id` 形如 `作者名.插件名`，两段都只能用小写字母、数字、`-`，且 `author` 必须等于 `id` 的第一段。
- `version` 省略时客户端取该仓库 semver 最高的 `{id}_*.zip`；写了就精确匹配该版本。
- `tags` 可选 `provider` / `tool` / `skill` / `agent` / `mcp` / `ui` / `integration` / `editor` / `other`，1–4 个。
- `name` / `description` 支持多语言映射（`default`、`zh-CN`、`en` 等），但**必须与包内 `plugin.json` 的文字逐字一致**，否则校验不通过。
- 不要写 `package_url`、`lastUpdate` 这类字段，schema 不允许。

### 三、CI 会检查什么

PR 触发 `validate-index`，跑 `scripts/validate_index.py`：

- `index.json` 符合 `schema/index.schema.json`；
- **一次 PR 只能新增、更新或删除一个插件**；
- 新增条目必须在数组末尾；
- `repository` 是 GitHub 仓库且没被迁移改名；
- **PR 作者必须是该仓库的所有者**；
- 去该仓库 Releases 找 `{id}_{version}.zip`（未写版本则取最新），资产 ≤ 16 MiB；
- 下载后读 zip 根目录的 `plugin.json`，比对 `id` / `version` / `publisher` / `repository` 与 `name` / `description` 文案。

## 本仓库自有插件怎么发版

`aiverse.*` 与 `bigorange.github-mcp` 的仓库字段指向本仓库，所以它们的包发在本仓库的 **Releases**：

- Release tag 形如 `plugin/<插件短名>/<版本>`，标题 `{插件id} {版本}`；
- 资产名 `{插件id}_{版本}.zip`。

上线新版本时：先在本仓库发 Release 上传新 zip，再提 PR 把 `index.json` 里那条的 `version` 改掉。

## 客户端如何拉取

App 读取 `index.json`：条目的 `package_url`（若索引里带了直链）→ 该 `repository` 的 GitHub Releases → 该仓库 `main` 分支 `packages/` 目录，逐级回退。安装前校验包内 `publisher` 与索引 `author` 一致、`repository` 与索引一致。
