<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

# AiVerse plugin store index

This repository is the **plugin store index** for [AiVerse](https://github.com/yhdmgf/AiVerse). It uses the same layout as the AiCode plugin store (`jieapi/AiCode-Plugins-Store`): the repository only holds an `index.json`, and **plugin packages are not stored here** — each plugin publishes its package as a GitHub Release asset in its own repository.

## Installing

In AiVerse, open **Plugin store** → **Add source** (top right) and enter:

```
https://raw.githubusercontent.com/yhdmgf/aiverseRules/main/index.json
```

You can then browse and install every plugin listed here. Capabilities are shown before installation.

## Third-party stores

You can also add these third-party sources:

- [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) — index: `https://raw.githubusercontent.com/liulei92/aiverse-plugins/main/index.json`

## Repository layout

```
aiverseRules/
├── index.json          # plugin index: id / name / description / author / repository / version / tags
├── schema/
│   └── index.schema.json
├── scripts/
│   ├── validate_index.py        # PR validation: schema, release asset, manifest consistency
│   ├── test_validate_index.py   # unit tests for the validator
│   └── package_plugin.py        # pack sources/<plugin> into {id}_{version}.zip
├── icons/              # store icons, file name {id}.png
├── sources/            # source of the plugins maintained in this repo (archive only, not read by clients)
└── .github/workflows/
    ├── validate-index.yml       # validates index.json changes in PRs
    ├── release-plugin.yml       # packs and publishes a Release on plugin/** tags
    └── mirror-gitcode.yml
```

Packages are not in this repository. Each index entry points `repository` at the plugin's own repository and pins `version`; the client fetches the asset named `{id}_{version}.zip` from that repository's **Releases**.

To release a plugin maintained here: bump `version` in `sources/<plugin>/plugin.json`, commit, then push a tag `plugin/<plugin-id>/<version>` — `release-plugin.yml` builds `{id}_{version}.zip` and attaches it to a Release. No tag means no Release; a plain push only updates the source.

`sources/` keeps the source of the plugins maintained in this repository (`aiverse.*`, `bigorange.github-mcp`) so they can be edited and released from here. It is an author archive only — clients never read it.

## Plugins listed here

| Plugin | Author | Repository |
|---|---|---|
| `aiverse.dev-tools` | aiverse | Releases of this repository |
| `aiverse.background-approval` | aiverse | Releases of this repository |
| `aiverse.gateway` | aiverse | Releases of this repository |
| `aiverse.env-deps` | aiverse | Releases of this repository |
| `aiverse.scientific-mode` | aiverse | Releases of this repository |
| `aiverse.doubao-gateway` | aiverse | Releases of this repository |
| `bigorange.github-mcp` | bigorange | Releases of this repository |
| `jieapi.vue-language` | jieapi | [jieapi/aicode-plugins](https://github.com/jieapi/aicode-plugins) |
| `jieapi.lm-fingerprint` | jieapi | [jieapi/aicode-plugins](https://github.com/jieapi/aicode-plugins) |
| `lcs.mcp-market` | lcs | [Hakusho1dhsj/wuziqi](https://github.com/Hakusho1dhsj/wuziqi) |
| `wxichen.dsh-pet` | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `wxichen.yunget` | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `wxichen.imbridge` | wxichen | [wxichen/aicode-plugins](https://github.com/wxichen/aicode-plugins) |
| `plan.planfirst` | mira-dawn | [Mira-dawn/CE](https://github.com/Mira-dawn/CE) |
| `liulei92.clip` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.dumate-gateway` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.gpt-gateway` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.teleai-gateway` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.sv-parser` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |
| `liulei92.purge-lab` | liulei92 | [liulei92/aiverse-plugins](https://github.com/liulei92/aiverse-plugins) |

## Listing a plugin

### 1. Publish a Release in your plugin repository

1. Zip the plugin directory as `{plugin-id}_{version}.zip`, with `plugin.json` **at the zip root** (no extra nesting).
2. Create a Release in that repository and upload the zip. The asset name must be exactly `{plugin-id}_{version}.zip`, e.g. `wxichen.yunget_1.6.1.zip`.
3. The `repository` field inside `plugin.json` must be the plugin repository URL.

### 2. Open a PR against this repository

Append one entry to the **end** of the `plugins` array in `index.json`:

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

- Required: `id`, `name`, `description`, `author`, `repository`.
- `id` is `author.plugin`, both lowercase letters/digits/`-`; `author` must equal the first segment.
- `version` may be omitted — the client then picks the highest semver `{id}_*.zip` in that repository.
- `tags` allow `provider` / `tool` / `skill` / `agent` / `mcp` / `ui` / `integration` / `editor` / `other`, 1–4 of them.
- `name` / `description` accept localized maps, but must match the text inside the packaged `plugin.json` **exactly**.
- Do not add `package_url` or `lastUpdate`; the schema rejects unknown fields.

### 3. What CI checks

`validate-index` runs `scripts/validate_index.py`:

- the file matches `schema/index.schema.json`;
- **one plugin added, updated or removed per PR**;
- new entries must be appended at the end;
- `repository` exists on GitHub and has not been renamed/moved;
- **the PR author must own that repository**;
- the Release asset `{id}_{version}.zip` exists (or the newest one) and is ≤ 16 MiB;
- the packaged `plugin.json` matches the index on `id`, `version`, `publisher`, `repository`, `name` and `description`.

## Releasing plugins owned by this repository

`aiverse.*` and `bigorange.github-mcp` point `repository` at this repository, so their packages ship as Releases here:

- Release tag `plugin/<plugin-name>/<version>`, title `{plugin-id} {version}`;
- asset name `{plugin-id}_{version}.zip`.

To ship a new version: publish the Release with the new zip first, then open a PR bumping that entry's `version` in `index.json`.

## How the client resolves packages

The client reads `index.json` and tries, in order: `package_url` if present → GitHub Releases of `repository` → `packages/` on that repository's `main` branch. Before installing it verifies that the manifest `publisher` equals the index `author`, and `repository` matches.
