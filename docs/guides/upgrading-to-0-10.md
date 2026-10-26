# 升级到 TeaCSS 0.10.x

本指南覆盖从 0.9.4 升级到 0.10.1 及之后的 0.10.x。生成的 CSS 不变。

## 两个生态

TeaCSS 分为两个生态，各自发布，运行时互不依赖：

| 生态 | 发布的包 |
| --- | --- |
| teacss-ts（本仓库，TypeScript） | 9 个库包（`@teacss/core`、`config`、`runtime`、`directives`、`rule-helpers`、`autocomplete`、`preset-standard`、`preset-official`、`preset-icons`），Vite 集成 `@teacss/vite-ts`，`@teacss/cli`（命令 `teacss-cli`） |
| [teacss-rs](https://github.com/teacss/teacss-rs)（Rust） | 不带 `-ts` 后缀的集成名（`@teacss/vite`、`astro`、`rsbuild`、`bun`、`postcss`、`inspector`）、`@teacss/classes`（`cn`、`recipe`）、不带作用域的 `teacss` 命令与 VS Code 扩展 `yiqilaitech.teacss` |

本仓库按普通 semver 迭代，发布在 `latest` 标签下。0.10.0 是只发布了 10 个库包的过渡版本。

## 需要修改的地方

- **Vite 集成改名为 `@teacss/vite-ts`**，导出与选项不变：

  ```sh
  npm install --save-dev @teacss/vite-ts vite @teacss/preset-standard
  ```

  ```ts
  import { pluginTeacss } from "@teacss/vite-ts";
  ```

  不带后缀的 `@teacss/vite` 从 0.10.0 起是 teacss-rs 的 Rust 构建。
- **Astro、Rsbuild、Bun、PostCSS 集成与 `@teacss/inspector` 不再由本仓库发布**。已发布的 0.9.x 版本保留在 npm 上；
  继续使用这些构建工具，请改用 teacss-rs 的同名包，或改用 `@teacss/vite-ts` / `@teacss/cli`。
- **不带作用域的 `teacss` 包不再由本仓库发布**，这个名字归 teacss-rs。把 `teacss/core`、`teacss/preset-*` 的导入改为
  `@teacss/core`、`@teacss/preset-*`，并直接安装 CSS 入口里 `@presets` 列出的每个预设包：`@presets` 不再到
  `node_modules/teacss` 里找预设。
- **命令行由 `@teacss/cli` 提供，命令名是 `teacss-cli`**，与 Rust 的 `teacss` 命令区分：

  ```sh
  npm install --save-dev @teacss/cli @teacss/preset-standard
  npx teacss-cli "src/**/*.{ts,tsx,html}" -o tea.css --watch
  ```

- **删除 `engine` 选项（配置与插件默认值）和 `TEACSS_ENGINE` 环境变量**。`@teacss/core` 不再依赖 `@teacss/engine`，
  生成一律走 TypeScript 引擎。
- **`@teacss/language-service` 与 `@teacss/language-server` 不再发布**，已发布的版本保留在 npm 上。
  编辑器支持由 teacss-rs 的 `teacss lsp` 与 VS Code 扩展提供。
- **VS Code 扩展**：`yiqilaitech.teacss` 由 teacss-rs 发布，本仓库最后一次上传是 0.9.4。
- **`@teacss/classes` 改由 teacss-rs 维护**。本仓库最后一次发布是 0.10.1，之后的版本来自 teacss-rs；`cn`、`recipe` 的用法见 teacss-rs 的说明。

## 不变的地方

类名、CSS 入口、`@presets`、`@source`、主题与 `pluginTeacss()` 的选项都不变。
