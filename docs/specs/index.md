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

未落地契约:

- [**v00.51** — Blend mode utility 重命名](v00.51-rename-existing-utilities.md):Accepted / P1. 在新增 W3C 属性前先硬切两个已确认不够可预测的现有名称:`bg-blend:` → `bg-blend-mode:`、`mix-blend:` → `mix-blend-mode:`;旧名不保留 alias。
- [**v00.52** — W3C 待提供属性覆盖](v00.52-w3c-pending-properties.md):Draft / P1. 依赖 v00.51;把 W3C coverage 中当前 263 个 `待提供` property 固化为实现契约;要求每项补 `presetStandard` 规则、测试、词汇文档和 Storybook 教学材料,完成后再从 coverage 标记为 `✓`。
- [**v00.53** — Rule 分组对齐](v00.53-rule-group-alignment.md):Draft / P1. 以 `docs/knowledge/rule-groups.md` 的 48 组为单一来源,要求 `presetStandard` rules、Storybook `standard/<group>` 画廊、generated vocab、`vocabulary.md` 和相关文档全部按同一 group/order 对齐,且不改变 public utility 行为。
- [**v00.55** — Story Example Visual Audit](v00.55-story-example-visual-audit.md):Draft / P1. 逐页审计所有 `standard/<group>` 属性示例,把视觉错误、无效果、上下文缺失、被 inline style 覆盖、light/dark 失效、非视觉属性缺少可检查证据等问题记录为可验收的修复清单。
- [**v00.49** — 生成热路径复用编译产物](v00.49-generation-reuse-cache.md):Accepted / P1. Phase A(condition descriptor cache)已落地并把 HEAVY 100k 推到 0.89× Tailwind;Phase B-E 作为后续 profile-driven 候选保留,要求输出字节级不变。

实现并验证通过后关闭契约:把现状并入提案、删除契约文档(git 历史保留原文)。

已归档的批次(现状记录在 [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md)):

- **v00.50** — CSS 变量 fallback 分隔符 `,` → `|`:值侧 `$name` 保持引用,`$name|fallback` 输出 `var(--name, fallback)`,旧 `$name,fallback` 不再表示 fallback;`|` 只在 CSS var fallback 内有语义。现状并入提案 §值/符号速查表。
- **v00.54** — Standard Story Format:所有 `standard/<group>` 属性页统一为标题区、默认展开的 `Core examples`、默认收起的 `Token reference`;reference 由 generated vocab 完整枚举每个 `data-token`,手写 demo 只负责核心教学示例并可通过共享 `DemoCanvas` 定制 examples/reference 文案或内容。`condition`/`responsive` 等 bases 手写页也使用同一折叠结构;light/dark 视觉依赖 theme-aware colors 和 Storybook theme global。2026-07-03 已同意;现状并入提案 §规则/Storybook 画廊。
- **v00.48** — 内建类名合并 `cn`:clsx 拆分拼接 + 语义合并(同前缀/条件后覆盖前);双射 → 前缀即冲突组,免维护冲突表,裸关键字(可映射单个或多个 atom)/重叠用 preset 的 **O(1)** 小表补;**非对称精确**重叠默认;保留输入序;`resolve` 成对钩子、tagged-template 调用点缓存。机制在 `@teacss/core`(`createMerger` + `conflicts` / `mergePlugins` 配置位 + `generator.merge`),词汇在 preset(内部 conflicts 小表、merge plugin + 预绑定 `cn` 的 `/merge`);运行期打包零引擎。参考 cnfast。现状并入提案 §二。

- **v00.45** — 生成热路径去异步税(sync fast-path):每词条 async-over-sync → ~22% GC;三处同步快路径后生成 CPU −23%、变体匹配自身 −67%,输出字节级不变。现状并入提案 §五。
- **v00.46** — 动态规则 fallback 前缀分桶:索引枚举 `^前缀:` 笛卡尔积,fallback 50→11、生成 CPU 再 −11%,2304 token 同一 SHA。现状并入提案 §五。
- **v00.47** — 削减每词条 GC 分配:堆采样定位到 stringifyUtil/applyVariants;第一轮安全微减(免重建 ruleMeta、省 slice/sort)→ 堆 −43%/−27%、生成 CPU ~−4%,字节级不变。结论:GC 主要是必需的输出构造,安全空间已近下限,更激进的 continuation 重写列入 V1。现状并入提案 §四/§五。

- **v00.01** — 取消按值分派的重载前缀。
- **v00.02** — 取消并存的缩写别名。
- **v00.03** — `overscroll`→`overscroll-behavior`、`size`→`square`、`border-image-repeat`→`border-repeat`(逻辑方向三字母调整已取消)。
- **v00.30** — 词汇微调批次:`emphasis-*` longhand / `text-emphasis` shorthand / `font-feature` / `bg-attachment` 前缀改名、`position-area` 枚举收紧、`text-decoration-line` 裸值族；曾新增的 `font-variant` 简写后续移除，保留 `font-variant-*` longhand。
- **v00.31** — 画廊与 `rules/` 源码按 CSS 规范模块重排为 29 组(纯组织,输出不变)。
- **v00.32** — 调色板档位编号 `01`–`12` → `100…950`(语义编号,硬切替换;`150`/`850` 为半档)。
- **v00.33** — 常用 conditions 补全(`@os-dark/os-light`、`@transparency-*`、`@pointer-*`、`@touch/@stylus`),定义在 conditions/,不走 theme。(裸 `@grid` 后撤回,见下)
- **撤回** — 裸 `@grid`(`@supports (display: grid)` 简写):只是更短、要背、与 `grid` 工具类同名易误读;改用函数式 `@supports(...)`。
- **v00.34** — conditions 对照 Tailwind 补齐:`@!` 否定 at-rule(`not-forced-colors`/`not-supports-*` 等价)、`@user-valid/-invalid`、`@inverted-colors/@noscript/@pointer-none/@any-pointer-*`、`@group-aria-*`/`@peer-aria-*`。
- **v00.42** — 删除结构化 Recipes(`defineRecipe`):属 app 层 JS 配置、未完工、组件变体本属组件层;变体需求下沉到 cva 风格组件层,保留 Shortcuts。后续撤回 `@recipe` CSS 入口指令,具名 class 复用改用普通 CSS 规则 + `@apply`。
- **v00.40** — CSS 入口配置 + 主题(`@source`/`@preset`/`@teacss` + `@custom {}`,`@import` 仍是原生 CSS),删 `teacss.config.ts`,app 层不可加 custom rule;主题用入口 `@custom {}` 块(原生 CSS 自定义属性)、模式走 `@custom dark/light {}`,`modes`/`defaultMode` 退役;扩展性下沉到 preset/JS。
- **v00.43** — 配置解析统一到 CSS 入口:`@teacss/config` 成为唯一解析器、只读 CSS 入口(`teacss.config.ts` 彻底取消、无 fallback、去 unconfig/jiti),解析原语(parseEntry/resolvePresets/customToTheme)下沉到 config 且去 css-tree;所有集成经 config 自动 entry-driven;入口发现 `index.css`→`src/index.css`→扫描,可 package.json 覆盖。后续修订:取消隐含默认 preset,入口必须显式声明 `@preset`(engine 层 config 不依赖任何 preset)。
- **v00.44** — `@apply` 任意 `.css` 文件内就地内联:把 `@teacss/directives` `transformDirectives`(css-tree,build-only)接进 rsbuild/vite/cli(astro 经 vite),默认对每个 `.css` 生效 + fast-bail,作用范围可配;`@apply` 带条件发宿主作用域兄弟规则;同遍处理 `@screen`/`theme()`/`icon()`;入口先生成约定;`@teacss/postcss` 保留为平行实现 + 一致性测试;CSS-in-JS 暂不做。
