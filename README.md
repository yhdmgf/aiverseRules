<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

# AiVerse 插件商店仓库

本仓库是 [AiVerse](https://github.com/yhdmgf/AiVerse) 的**插件商店**：托管可安装的插件包（zip）与 `index.json` 索引。用户在 App 的插件商店里添加本仓库地址即可浏览与安装。

## 安装方式

在 AiVerse 的**插件商店**页 → 右上角**添加来源** → 填入：

```
https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/index.json
```

即可浏览并安装本仓库的插件。安装前会展示插件声明的能力，确认后启用。

## 第三方插件仓库

除本仓库外，也可在插件商店里添加以下第三方来源，浏览更多插件：

- [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) — liulei92 维护的第三方插件集合；索引：`https://raw.githubusercontent.com/liulei92/aiverse-plugins/main/index.json`

## 仓库结构

```
aiverserules/
├── index.json          # 插件索引：名称 / 简介 / 版本 / 分类 / 更新时间
├── packages/           # 插件包，文件名 {id}_{version}.zip
│   └── <id>_<version>.zip
├── sources/            # 插件源码（审核通过时自动解压展开，可直接在线浏览）
│   └── <id>/…
└── icons/              # 插件图标，文件名 {id}.png
```

## 插件源码

审核通过的插件，其源码会自动解压到 `sources/<插件id>/`，可直接在 GitHub 上按文件浏览，无需下载 zip：

```
https://github.com/yhdmgf/aiverseRules/tree/main/sources/<插件id>
```

源码目录与插件 id 同名，路径规则固定，直接在仓库里按目录浏览即可。

## 贡献插件

### 方式一：在源码目录提交 PR（推荐）

适合希望源码公开可审阅、后续持续维护的插件。

1. **Fork 本仓库**，克隆到本地：

   ```bash
   git clone https://github.com/<你的用户名>/aiverseRules.git
   cd aiverseRules
   ```

2. **在 `sources/` 下新建自己的插件目录**，目录名用插件 id：

   ```
   sources/<你的作者名>.<插件名>/
   ├── plugin.json       # 插件清单（必需）
   ├── dist/main.js      # 入口脚本（按 plugin.json 的 runtime.entry）
   ├── assets/           # 静态资源（可选）
   └── README.md         # 插件说明（建议）
   ```

   插件 id 规则：`作者名.插件名`，两段都只允许字母、数字、`_`、`-`，长度 1–32。作者名可以包含中文。

3. **编写 `plugin.json`**，最小示例：

   ```json
   {
     "manifestVersion": 1,
     "id": "作者名.插件名",
     "name": { "default": "My Plugin", "zh-CN": "我的插件" },
     "version": "1.0.0",
     "publisher": "作者名",
     "repository": "https://github.com/yhdmgf/aiverseRules",
     "description": { "default": "What it does", "zh-CN": "插件用途" },
     "license": "MIT",
     "engines": { "pluginApi": "^1.0.0" },
     "runtime": { "type": "javascript", "entry": "dist/main.js" },
     "contributes": { }
   }
   ```

   > `publisher` 必须与 `id` 的第一段完全一致，否则清单校验不通过。

4. **打包**，把插件目录打成 `{id}_{version}.zip`（zip 根目录直接是 `plugin.json`，不要多套一层目录），放到 `packages/`。

5. **在 `index.json` 的 `plugins` 数组里加一条**（保持 `schema_version: 1`）：

   ```json
   {
     "id": "作者名.插件名",
     "name": { "default": "My Plugin", "zh-CN": "我的插件" },
     "description": { "default": "What it does", "zh-CN": "插件用途" },
     "author": "作者名",
     "repository": "https://github.com/yhdmgf/aiverseRules",
     "version": "1.0.0",
     "license": "MIT",
     "tags": ["tool"],
     "package_url": "https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/packages/作者名.插件名_1.0.0.zip"
   }
   ```

   `tags` 可选值：`provider` / `tool` / `skill` / `agent` / `mcp` / `ui` / `integration` / `other`。

6. **提交并开 PR**：

   ```bash
   git checkout -b feat/add-<插件id>
   git add sources/ packages/ index.json
   git commit -m "feat(plugin): 新增 <插件id> v1.0.0"
   git push origin feat/add-<插件id>
   ```

   然后在 GitHub 上向本仓库 `main` 分支发起 Pull Request，说明插件用途与所需权限。

### 方式二：通过审核后台上传

适合不想走 PR 的插件。在 AiVerse 的插件管理页把插件打包后上传，进入待审核队列；管理员在审核后台人工检查包结构与内容，通过后自动发布到本仓库（同时展开源码到 `sources/`）。

## 审核标准

- 包内必须含 `plugin.json`，`manifestVersion` 为 `1`，`publisher` 与 `id` 首段一致。
- 不得包含 `.php` / `.exe` / `.sh` / `.so` / `.dex` / `.apk` / `.jar` / `.wasm` / `.class` / `.py` 等可执行或脚本文件。
- 不得有路径穿越（`..`、绝对路径、反斜杠）。
- 单文件 ≤ 2 MB，整包解压后 ≤ 16 MB。
- 声明所需能力，不得申请与功能无关的权限。

## 客户端如何拉取

App 读取 `index.json`，按条目的 `package_url`（有则直连）→ GitHub Releases → 仓库 `packages/` 目录的顺序取包，安装前校验清单 `publisher` 与索引 `author` 一致、`repository` 与索引一致。
