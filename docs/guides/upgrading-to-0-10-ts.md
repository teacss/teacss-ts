# 升级到 TS 版本线 0.10.0-ts

本指南覆盖从 0.9.4 升级到 TypeScript 版本线 `0.10.0-ts.N`（从 `0.10.0-ts.0` 开始）。生成的 CSS 不变。

## 版本与标签

TeaCSS 现在分两个生态，各自发布，运行时互不依赖：

| 生态 | 版本 | npm 标签 | 内容 |
| --- | --- | --- | --- |
| teacss-ts（本仓库，TypeScript） | `0.10.0-ts.N`，从 `0.10.0-ts.0` 起只递增 `N` | `ts` | 全部 19 个 `@teacss/*` 包：库、构建集成、`@teacss/cli` 与两个 language 包 |
| [teacss-rs](https://github.com/teacss/teacss-rs)（Rust） | 普通 semver，从 0.10.0 起 | `latest` | 同名的构建集成、不带作用域的 `teacss` 命令与 VS Code 扩展 `yiqilaitech.teacss` |

TS 版本的全部功能保留并继续迭代，只发布在 `ts` 标签下，从不移动 `latest`。

- 用 `@ts` 安装每一个 `@teacss/*` 包，例如：

  ```sh
  npm install --save-dev @teacss/vite@ts vite @teacss/preset-standard@ts
  npm install @teacss/classes@ts
  ```

- 各包之间按精确版本互相依赖。混装 `@ts` 与 `latest` 会装出两份 `@teacss/core`。
- `^0.10.0` 这类范围不会选到预发布版本，lockfile 之外请写精确版本（`0.10.0-ts.N`）或 `@ts` 标签。
- 库包的 `latest` 停在 0.10.0：那是过渡期只发布了 10 个库包的版本，不再更新。集成包的 `latest` 在 teacss-rs 发布前仍是 0.9.4。

## 需要修改的地方

- **不带作用域的 `teacss` 包不再由本仓库发布**，这个名字归 teacss-rs。把 `teacss/core`、`teacss/preset-*` 的导入改为
  `@teacss/core`、`@teacss/preset-*`，并直接安装 CSS 入口里 `@presets` 列出的每个预设包：`@presets` 不再到
  `node_modules/teacss` 里找预设。
- **命令行改由 `@teacss/cli` 提供，命令名是 `teacss-cli`**，与 Rust 的 `teacss` 命令区分：

  ```sh
  npm install --save-dev @teacss/cli@ts @teacss/preset-standard@ts
  npx teacss-cli "src/**/*.{ts,tsx,html}" -o tea.css --watch
  ```

- **删除 `engine` 选项（配置与插件默认值）和 `TEACSS_ENGINE` 环境变量**。`@teacss/core` 不再依赖 `@teacss/engine`，
  生成一律走 TypeScript 引擎。去掉这些设置即可。
- **VS Code 扩展**：`yiqilaitech.teacss` 由 teacss-rs 发布，本仓库最后一次上传是 0.9.4。

## 不变的地方

类名、CSS 入口、`@presets`、`@source`、主题与插件 API（`pluginTeacss()` 等）都不变。
