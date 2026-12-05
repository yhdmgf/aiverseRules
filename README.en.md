<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

# AiVerse Plugin Store Repository

This repository is the **plugin store** for [AiVerse](https://github.com/yhdmgf/AiVerse): it hosts installable plugin packages (zip) and the `index.json` index. Users add this repository as a source in the app's plugin store to browse and install plugins.

## Installation

In AiVerse, open the **Plugin Store** page → tap **Add source** (top-right) → enter:

```
https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/index.json
```

Then browse and install plugins from this repository. The capabilities a plugin declares are shown before installation; it is enabled once you confirm.

## Third-party plugin repositories

Besides this repository, you can add the following third-party sources in the plugin store to browse more plugins:

- [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) — a third-party plugin collection maintained by liulei92; index: `https://raw.githubusercontent.com/liulei92/aiverse-plugins/main/index.json`

## Repository layout

```
aiverserules/
├── index.json          # Plugin index: name / description / version / tags / last update
├── packages/           # Plugin packages, named {id}_{version}.zip
│   └── <id>_<version>.zip
├── sources/            # Plugin source code (unpacked automatically on approval, browsable online)
│   └── <id>/…
└── icons/              # Plugin icons, named {id}.png
```

## Plugin source code

When a plugin is approved, its source is unpacked into `sources/<plugin-id>/`, so you can browse it file by file on GitHub without downloading the zip:

```
https://github.com/yhdmgf/aiverseRules/tree/main/sources/<plugin-id>
```

Source directories are named after the plugin id, so the path is predictable — just browse the folder in the repository.

## Contributing a plugin

### Option 1: open a pull request (recommended)

Best for plugins whose source should stay public and maintainable.

1. **Fork this repository** and clone it locally:

   ```bash
   git clone https://github.com/<your-username>/aiverseRules.git
   cd aiverseRules
   ```

2. **Create your plugin directory under `sources/`**, named after the plugin id:

   ```
   sources/<publisher>.<plugin-name>/
   ├── plugin.json       # Plugin manifest (required)
   ├── dist/main.js      # Entry script (per plugin.json runtime.entry)
   ├── assets/           # Static assets (optional)
   └── README.md         # Plugin docs (recommended)
   ```

   Plugin id format: `publisher.plugin-name`. Both segments accept letters, digits, `_` and `-`, length 1–32. The publisher segment may contain non-ASCII letters.

3. **Write `plugin.json`**, minimal example:

   ```json
   {
     "manifestVersion": 1,
     "id": "publisher.plugin-name",
     "name": { "default": "My Plugin", "zh-CN": "我的插件" },
     "version": "1.0.0",
     "publisher": "publisher",
     "repository": "https://github.com/yhdmgf/aiverseRules",
     "description": { "default": "What it does", "zh-CN": "插件用途" },
     "license": "MIT",
     "engines": { "pluginApi": "^1.0.0" },
     "runtime": { "type": "javascript", "entry": "dist/main.js" },
     "contributes": { }
   }
   ```

   > `publisher` must match the first segment of `id` exactly, otherwise manifest validation fails.

4. **Package it** as `{id}_{version}.zip` (with `plugin.json` at the zip root, no extra nesting) and place it in `packages/`.

5. **Add an entry to the `plugins` array in `index.json`** (keep `schema_version: 1`):

   ```json
   {
     "id": "publisher.plugin-name",
     "name": { "default": "My Plugin", "zh-CN": "我的插件" },
     "description": { "default": "What it does", "zh-CN": "插件用途" },
     "author": "publisher",
     "repository": "https://github.com/yhdmgf/aiverseRules",
     "version": "1.0.0",
     "license": "MIT",
     "tags": ["tool"],
     "package_url": "https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/packages/publisher.plugin-name_1.0.0.zip"
   }
   ```

   Allowed `tags`: `provider` / `tool` / `skill` / `agent` / `mcp` / `ui` / `integration` / `other`.

6. **Commit and open a pull request**:

   ```bash
   git checkout -b feat/add-<plugin-id>
   git add sources/ packages/ index.json
   git commit -m "feat(plugin): add <plugin-id> v1.0.0"
   git push origin feat/add-<plugin-id>
   ```

   Then open a Pull Request against this repository's `main` branch, describing what the plugin does and which capabilities it needs.

### Option 2: upload through the review console

For plugins that prefer not to go through a PR. Package the plugin in AiVerse's plugin manager and upload it; it enters the review queue. An administrator inspects the package structure and contents in the review console; on approval it is published to this repository automatically (with its source unpacked into `sources/`).

## Review criteria

- The package must contain `plugin.json` with `manifestVersion` set to `1`, and `publisher` must match the first segment of `id`.
- No executable or script files: `.php` / `.exe` / `.sh` / `.so` / `.dex` / `.apk` / `.jar` / `.wasm` / `.class` / `.py`.
- No path traversal (`..`, absolute paths, backslashes).
- Single file ≤ 2 MB, unpacked package ≤ 16 MB.
- Declare only the capabilities the plugin actually needs.

## How the client fetches packages

The app reads `index.json` and resolves each entry's package by trying, in order: `package_url` (direct link) → GitHub Releases → the repository's `packages/` directory. Before installing it verifies that the manifest `publisher` matches the index `author` and that the manifest `repository` matches the index.
