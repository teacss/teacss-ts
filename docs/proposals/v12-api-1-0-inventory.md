---
status: accepted
priority: P1
---

# 1.0 API 清单与冻结条件

## Status

- As of：2026-10-14，已接受（用户要求开始 1.0 前整理）。0.8.2 已于 2026-10-14 发布，含本提案的七项整理。
- Works now：本文按 0.8.2 整理前的仓库状态（`54bc8df0`）列出所有对外表面，并给出分级建议；文中的导出数量是整理前的，整理后的结果见“1.0 前整理”与 [规格](../specs/pre-1-0-api-cleanup.md)。数字来自当时的构建产物与测试：
  公开包导出逐个导入 `dist` 统计，Standard 类名数取自 `scripts/gen-vocab.test.mjs`，Official 名字数取自 `shortcuts` 导出。
- Decided：2026-10-14 用户答复开放问题 1、2：第三方预设不在 1.0 承诺之内；视觉取值可在小版本调整。
- Version plan：2026-10-14 用户决定，至少半年内（约 2027-04 前）不做升 1.0 的决定，API 稳定后再发布。
  此前 teacss-ts 的发布都用 0.8.x；0.9.0 留给 teacss-rs 做兼容，teacss-ts 不使用。
- Cleanup：2026-10-14 用户定了四项方向：集成作者接口归工具级；`@teacss/rsbuild` 的 `generateEntryCss`、`makeReadSources`
  升为稳定，其余 5 个实现导出删除；命令只由 `teacss` 提供；删除 `teacss` 主入口。七项整理按下文“1.0 前整理”完成，
  随 0.8.2 发布，替换表在两份升级指南中。
- Next：冻结条件 2 至 5；开放问题 1 至 3。
- Known limits：只列名字和契约，不列每个类名；单个类名的清单由生成的词表和测试固定。类型导出（`interface`、`type`）未逐个统计。

## Problem

TeaCSS 从 0.6.3（2026-10-01）到 0.8.1（2026-10-12）在 npm 上发了 11 个版本。2026-09-25 以来有 8 个破坏性提交，
0.8.0 又按 v07、v08 删除了 20 多个 Official 名字。现在没有一份文件写明哪些名字算公共 API。
结果是两件事说不清：

1. 什么改动算破坏性。今天的 `@teacss/astro` 改名显然算；`@teacss/rsbuild` 删掉 `resolveMinify` 算不算，
   `@teacss/config/internal/source-scan` 里的 20 个函数算不算，没有依据。
2. 什么时候可以发 1.0。1.0 的承诺是“删除或改义要升大版本”，承诺的范围不先划定，就无法判断是否已经稳定。

## Proposed direction

所有对外表面分为三级：

| 级别 | 含义 | 1.0 之后删除或改义 |
| --- | --- | --- |
| 稳定 | semver 保护的公共 API | 只在大版本 |
| 工具 | 编辑器、检查器等开发工具的接口；用户通过 VS Code 或 CLI 使用，不直接调用 | 小版本可变，写入升级说明 |
| 内部 | 包之间协作用，不对使用方承诺 | 随时可变；1.0 前移出公开导出 |

各级共同的排除项：生成的 CSS 文本（逐字节内容、声明顺序、空白）、诊断信息的措辞、性能数字、Storybook 与示例。
类名或指令的含义不变而 CSS 文本变化，不算破坏性。
视觉取值（圆角、色值、阴影、控件高度、断点像素值、`--spacing` 默认值等）也不受承诺约束：名字稳定，取值可在小版本调整，
调整写入升级说明。

第三方预设不在 1.0 承诺之内。编写预设所需的 `definePreset`、规则与预设类型、`@teacss/rule-helpers` 留在内部级，
TeaCSS 自带的三个预设不受影响。

### 稳定：CSS 入口

| 表面 | 内容 |
| --- | --- |
| 指令 | `@presets`、`@source`、`@safelist`、`@custom`（含 `@custom <name> "<family>";` 别名语句）、六个角色列表 `@primary` `@neutral` `@success` `@warning` `@failure` `@general`、`@shortcut`、`@teacss`、`@apply` |
| 入口发现 | `package.json#teacss.entry`，否则 `index.css` 或 `src/index.css` 中顶层的空 `@teacss;` |
| 虚拟模块 | `virtual:teacss.css` |
| 导入图 | 无条件的本地 `@import` 进入配置图，路径按所在文件解析 |
| 预设短名 | `standard`、`official`、`icons` |

### 稳定：类名语言

| 表面 | 内容 |
| --- | --- |
| 语法 | `(property:value \| shortcut)[!](@condition)*`；`[...]` 任意值、`_` 表示空格；`$name`、`$name\|fallback`；`$name:value`；`{...}@cond` 分组，最多嵌套五层 |
| 条件族 | 状态（`@hover` 等）、断点 `@xs` 至 `@xl` 与 `@max-*`、容器 `@container-sm` 至 `@container-2xl`、`@lang-<tag>`、`@group-*` `@peer-*` `@in-*`、`@dark` `@light`、`@surface-hairline` `@surface-layered`、主体与目标选择器、任意选择器与 at-rule |
| Standard 词表 | 生成类名 25,048 个（去重 24,484 个），由 `gen-vocab.test.mjs` 的数量与 SHA-256 固定；间距步 `1x` 至 `9x`；色系 12 级加 `000` |
| Official 词表 | 组件、部件、修饰、`look-*` 外观、`compact` 密度上下文；0.8.5 包含 54 个 `label/prose/heading` 排版角色、`article` 族、六个 `material-*`、按钮变体与 `site-cross`。精确数量由生成词表测试固定 |
| Icons | 五个内置集合 `carbon` `crypto` `flagpack` `logo` `lucide`，写法 `icon:<collection>-<name>` |

### 稳定：DOM 上下文与 CSS 变量

| 表面 | 内容 |
| --- | --- |
| 七个角色 | `primary` `neutral` `focused` `success` `warning` `failure` `general`，类名写 `<role>-<step>` |
| html 属性 | `data-css-primary` `data-css-neutral` `data-css-success` `data-css-warning` `data-css-failure` `data-css-general` `data-css-appearance` `data-css-surface`（`hairline`、`layered`） |
| 结构标记 | `data-css-group`、`data-css-peer` |
| CSS 变量 | `--color-<role\|family>-<step>`、`--spacing`、`--shadow-ambient` |
| 层 | `LAYER_*` 常量对应的层名 |

### 稳定：JavaScript

| 包 | 稳定导出 |
| --- | --- |
| `@teacss/classes` | `cn`、`recipe`、`omitAttributes` 及其类型 |
| `@teacss/vite` | `pluginTeacss`、`defineConfig` |
| `@teacss/astro` | `pluginTeacss` |
| `@teacss/rsbuild` | `pluginTeacss`、`generateEntryCss`、`makeReadSources` |
| `@teacss/bun` | `pluginTeacss`、`watchTeacssBuild` |
| `@teacss/postcss` | `pluginTeacss` 与默认导出；`./esm` 的 `createPlugin` |
| `@teacss/preset-standard` | `presetStandard`、默认导出、`defineConfig`、`transformerCompileClass`；`./constants` 的 296 个值表 |
| `@teacss/preset-official` | `presetOfficial`、默认导出、`shortcuts` |
| `@teacss/preset-icons` | `presetIcons`、默认导出、`icons`、`BUNDLED_COLLECTIONS`；`./browser`、`./core` |
| `@teacss/cli` | `teacss-cli` 命令；`build`、`checkProject`、`initializeConfig` |
| `@teacss/config` | `resolveEntryConfig`、`loadConfig`、`parseEntry`、`EntryConfigError` |
| `@teacss/runtime` | `createContext` |

### 稳定：CLI

`teacss-cli [...patterns]` 及选项 `-o/--out-file`、`--stdout`、`-c/--config`、`--check`、`-w/--watch`、`--rewrite`、
`--preflights`、`-m/--minify`、`--debug`、`--split-css`、`--preset`、`--unmatched`。

### 工具

`@teacss/autocomplete`（9 个导出）、`@teacss/language-service`（23 个）、`@teacss/language-server`（5 个及 `./server`）、
`@teacss/inspector`（6 个，`pluginInspector` 除外，它按稳定处理）、VS Code 扩展的 `teacss.*` 设置与命令。

集成作者接口是工具级，Skill 的 `integration-authors.md` 教的就是这一组：`@teacss/directives/core`、
`@teacss/runtime/source-generation`、`@teacss/core` 的 `splitClassTokens`、`expandVariantGroup`、`expandClassGroups`，
以及 `@teacss/classes` 的类型。第三方集成与第三方预设一样不在 1.0 承诺之内。

### 内部

内部级的导出不能从包里删掉：仓库里的预设和适配器通过 npm 包互相引用这些名字。它们保留导出，semver 不覆盖。

| 表面 | 现状 |
| --- | --- |
| `@teacss/config/internal/source-scan` | 公开子路径，20 个函数 |
| `@teacss/config` 其余 21 个导出 | 入口解析、诊断、扫描的实现函数；源码中 8 处 `@internal` 标注 |
| `@teacss/core` | 97 个导出，含 `BetterMap`、`CountableSet`、`TwoKeyMap`、`clone`、`hash`、`e`、`createNanoEvents` 等工具函数 |
| `@teacss/runtime` 其余导出与 `./source-generation` | 变换管线与源生成实现 |
| `@teacss/rule-helpers` 及四个子路径 | 规则作者用的解析与取值函数，共 112 个导出 |
| `@teacss/directives` 主入口 | 指令变换实现 |

### 1.0 前整理

下列各项是在统计中发现、冻结前处理的地方，按“不留兼容层”的规则直接删除。2026-10-14 全部完成：

1. 内部级表面：跨包引用的导出保留，只在本文标为内部；`@teacss/rsbuild` 删除 `generate`、`optimize`、`transformCss`、
   `resolveMinify`、`DEFAULT_TARGETS`，实现移到包内的 `src/plugin.ts`。
2. `@teacss/directives` 不再重复导出 `customToTheme`、`diagnoseCustom`、`parseEntry`、`resolvePresets`。
3. `@teacss/cli` 不再注册 `teacss` 命令，命令只由 `teacss` 提供。
4. 删除 `teacss` 主入口；Standard 常量表从 `@teacss/preset-standard/constants` 导入。
5. 两个 `defineConfig` 都保留，类型不同：`@teacss/vite` 的约束插件选项，`@teacss/preset-standard` 的约束 `UserConfig`。不改代码。
6. 默认导出与具名导出都保留：文档以具名导出为准，默认导出照顾按默认导出加载插件的宿主（如 PostCSS 配置）。不改代码。
7. `@teacss/inspector` 的注释和警告改称 `pluginTeacss()`。
8. 2026-10-26：不带作用域的 `teacss` 包让给 teacss-rs 发布 Rust 二进制，本仓库不再发布它。命令改名为 `teacss-cli`，与编程接口一起由 `@teacss/cli` 提供（取代第 3 条），不与 Rust 的 `teacss` 冲突；预设从各自的包安装。

### 冻结条件

满足全部条件后发 1.0.0：

1. 本清单经用户接受，并完成“1.0 前整理”。
2. 连续两个已发布版本，稳定级没有破坏性改动。
3. teasim 下的使用方在已发布的包上完成迁移并通过各自检查。
4. 1.0 之后的删除规则写入 `AGENTS.md`（见开放问题 1）。
5. v0 合约改写为 1.0 合约，删除文档中的 pre-1.0 说明。

## Scope

包括：分级规则、各级清单、1.0 前整理项、冻结条件。

不包括：整理项的实现（接受后另写规格）；版本号变更（仓库保持 0.8.2）；teasim 仓库的迁移；
单个类名、单个图标的逐条清单。

## Rationale

按级别划定承诺，而不是“包里导出的都算”：`@teacss/core` 的 97 个导出里有大量工具函数，
全部承诺会让内部重构也变成大版本。反过来，只承诺 JavaScript 而不承诺类名也不对：使用方写得最多的是类名、
指令和 html 属性，它们才是破坏面最大的地方，过去三周的破坏性改动也几乎都发生在这里。

稳定级的类名数量由已有测试固定（数量与 SHA-256），所以“稳定级有没有破坏性改动”可以用测试差异判断，不靠记忆。

## Open questions

已决定（2026-10-14）：第三方预设不在承诺之内；视觉取值可在小版本调整，断点与 `--spacing` 不例外。

1. 1.0 之后删除名字的规则：直接升大版本，还是保留别名过一个弃用期。现行规则是不留兼容层。
2. Icons 集合的内容来自上游图标库，集合内图标的增删是否受承诺约束。
3. VS Code 扩展是否继续与 npm 包同号发布。
