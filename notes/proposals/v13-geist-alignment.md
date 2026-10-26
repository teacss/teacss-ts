---
status: accepted
priority: P1
---

# 设计系统向 Geist 的克制靠拢

## Status

- As of：2026-10-19，方向已由所有者定案（九条决定，见下文 Problem 的来源），版本定为 **0.8.5**。
  所有者已于 2026-10-19 授权按规格实施，验证后提交并推送。
- Works now：本提案、[规格](../specs/geist-alignment.md)（accepted，Q0–Q6 已答复）与[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)。
  实施与验证记录见计划。
- Answers：2026-10-19 所有者答复 Q0–Q5：Official 只引用角色台阶、不绑定物理色板；材质类名 `material-*` 与组件分开；
  `prose` 改名 `article`；根属性 `data-css-surface`；删除三个用途类；控件保留小屏 16px。规格转为 accepted。
- Answers（续）：Q6 不提供关闭自带字体的开关，项目自行覆盖字体变量。七个问题全部答复。
- Implemented：2026-10-19 按规格完成并推送到 master，版本号已升为 0.8.5，见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)。
- Released：0.8.5 于 2026-10-19 从 `786b4d40` 发布到 npm 与 Marketplace。
- Notified：2026-10-21 已通知 billgo-skills（版本号）与 teasim-astro（迁移）。
- Known limits：`url()` 交付方案与 `slashed-zero`、`tabular-nums` 的实测结论见规格 §5 与[字体证据](../plans/geist-font-evidence.md)。

## Problem

billgo 的设计系统决定向 Vercel Geist 的克制与简洁靠拢（2026-10-19，所有者与 billgo-skills 会话定案，
九条决定的原文由 billgo-skills 提供）。TeaCSS 定义所有 Web 数值和类名，其余仓库（teasim/astro、
billgo 的 design skill、三个原生 Kit）都依赖它，所以 TeaCSS 先行。

现状与目标的差距：

1. 圆角 7x–9x（20/24/32px）偏小，营销页大圆角不够用。
2. 表面只有一种分层观感（`neutral-150` 页面、`neutral-100` 面板），没有"同底加细边"的克制风格。
3. 浮层的填充、边框、阴影、圆角散落在 `surface-card` 等四个名字和手写组合里，没有按高低排列的材质。
4. `text-1x`–`9x` 与 `heading-1x`–`9x` 只差行高，不区分单行与多行；八个按用途命名的类
   （`text-control`、`text-body` 等）把响应式字号和用途绑在一起；没有等宽角色。
5. 字体首选 IBM Plex，但 TeaCSS 不带字体文件，未安装时退回系统字体。
6. `btn` 没有颜色变体，每个项目手写 `bg-color:primary-800 …`。
7. 动效文档里有 `scale:105` 悬停示例，与"状态变化用颜色台阶"的原则冲突。
8. site frame 没有标出栅格交点的部件。

## Proposed direction

一个版本（0.8.5）内完成八项，按决定原文执行，细节由[规格](../specs/geist-alignment.md)定义：

| # | 方向 | 破坏性 |
| --- | --- | --- |
| 1 | 圆角 7x/8x/9x 改为 24/32/48px | 取值变化（视觉取值可在小版本调整，见 v12） |
| 2 | 新根属性选择表面风格：细边（默认）或分层 | 默认观感变化 |
| 3 | Official 六种表面材质，替代 `surface-card` 等四个名字 | 删除四个名字 |
| 4 | 排版角色 `label`/`prose`/`heading` 各九档及 `-mono` 变体，共 54 个名字；删除 `text-1x`–`9x` 与八个用途类；`prose-hans`/`prose-hant` 改名 | 删除 17 个名字、改名 2 个 |
| 5 | 字体首选 Geist Sans / Geist Mono，TeaCSS 自带可变 WOFF2 与 `@font-face`，无关闭开关 | 默认字体变化 |
| 6 | Official 按钮变体 `btn--primary` 等八个与 `btn--large` | 新增 |
| 7 | 动效文档：按下用颜色台阶，进退场只用透明度加 4px 位移 | 文档 |
| 8 | site frame 新增 `site-cross` | 新增 |

删除的名字不留别名，升级指南给出对照表（[不留兼容层](v12-api-1-0-inventory.md)的现行规则）。

## Scope

包括：Standard 的圆角刻度、字体栈、自带字体与根属性；Official 的材质、排版角色、按钮变体、
`site-cross` 与内部迁移；`@teacss/classes` 的排版合并组；Storybook 样本与 fixture；Skill、README、
v0 合约与升级指南；0.8.5 发布。

不包括：teasim/astro 的组件迁移（发布后由其会话跟进）；billgo skills 与原生 Kit（各自仓库）；
营销页里的 `rd:7x`–`9x` 用法（在 teasim 仓库）；`classic` 衬线字体（决定只涉及 sans 与 mono，
保留 IBM Plex Serif）。

## Rationale

- 九条决定已由所有者定案，本提案只做 TeaCSS 侧的落地，不重开方向。
- 一次发版：几项互相牵连（材质依赖表面风格；按钮与材质共用台阶规则；排版改名波及 Official 内部），
  分开发会让使用方迁移两次。
- 版本号按[路线](v12-api-1-0-inventory.md)留在 0.8.x；0.9.0 留给 teacss-rs。

## Open questions

Q0–Q6 已答复，见[规格 §10](../specs/geist-alignment.md#10-问题与答复)；`url()` 解析已由计划 T1 原型实测确定。
