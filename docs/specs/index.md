# Specs

This folder holds executable, SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The record of what the current version **already implements** lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Specs here lock down **future** behavior before it ships.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Index

**未落地(accepted,决策已定、待实现):**

- **[v00.40](v00.40-css-config.md)** — CSS 入口配置(`@source`/`@preset`/`@teacss`,`@import` 仍是原生 CSS),删 `teacss.config.ts`,app 层不可加 custom rule;扩展性下沉到 preset/JS。〔P1,accepted,分期实现〕
- **[v00.41](v00.41-native-theme.md)** — 原生 theme 定义:`$varname:value@theme` 注册主题变量(值已原生,补上 token 注册),**只在入口文件生效**;取代 JS theme 与 CSS `@theme {}` 块;模式覆盖走 `$X@theme@<mode>`,`modes`/`defaultMode` 退役。〔P1,accepted,决策已定〕

实现并验证通过后关闭、把现状并入提案、删除契约文档(git 历史保留原文)。

已归档的批次(现状记录在 [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md)):

- **v00.01** — 取消按值分派的重载前缀。
- **v00.02** — 取消并存的缩写别名。
- **v00.03** — `overscroll`→`overscroll-behavior`、`size`→`square`、`border-image-repeat`→`border-repeat`(逻辑方向三字母调整已取消)。
- **v00.30** — 词汇微调批次:emphasis-* / `font-feature` / `bg-attachment` 前缀改名、`position-area` 枚举收紧、`text-decoration-line` 裸值族、新增 `font-variant` 简写。
- **v00.31** — 画廊与 `rules/` 源码按 CSS 规范模块重排为 29 组(纯组织,输出不变)。
- **v00.32** — 调色板档位编号 `01`–`12` → `100…950`(语义编号,硬切替换;`150`/`850` 为半档)。
- **v00.33** — 常用 conditions 补全(`@os-dark/os-light`、`@transparency-*`、`@pointer-*`、`@touch/@stylus`),定义在 conditions/,不走 theme。(裸 `@grid` 后撤回,见下)
- **撤回** — 裸 `@grid`(`@supports (display: grid)` 简写):只是更短、要背、与 `grid` 工具类同名易误读;改用函数式 `@supports(...)`。
- **v00.34** — conditions 对照 Tailwind 补齐:`@!` 否定 at-rule(`not-forced-colors`/`not-supports-*` 等价)、`@user-valid/-invalid`、`@inverted-colors/@noscript/@pointer-none/@any-pointer-*`、`@group-aria-*`/`@peer-aria-*`。
- **v00.42** — 删除结构化 Recipes(`defineRecipe`):属 app 层 JS 配置、未完工、组件变体本属组件层;变体需求下沉到 cva 风格组件层,保留 Shortcuts。释放 `@recipe` 名给 v00.40 的 compile-to-class 复用指令。
