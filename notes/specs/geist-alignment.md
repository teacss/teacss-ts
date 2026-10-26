---
source: v13-geist-alignment
status: done
priority: P1
target-version: 0.8.5
---

# Geist 对齐契约

来源：[提案 v13](../proposals/v13-geist-alignment.md)，所有者 2026-10-19 定案。编写时基线 `43ff9b35`（0.8.4 之后）。
2026-10-19 所有者答复 §10 的 Q0–Q6（经 billgo-skills 会话转述），本规格转为 accepted。字体度量与六宿主交付已完成独立实测，
结果见 §5 与[字体证据](../plans/geist-font-evidence.md)。实现与验收已完成，见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)及[最终证据](../plans/geist-alignment-evidence.json)；0.8.5 已从 `786b4d40` 发布到 npm 与 Marketplace。

## 0. 基线（2026-10-19 实测）

- Official 共 434 个名字。受影响的现有名字：`text-1x`–`9x`、8 个用途类、`heading-1x`–`9x`、`prose`、
  `prose-hans`、`prose-hant`、`surface-card`、`surface-panel`、`surface-popup`、`surface-overlay`、`btn`、
  `look-pressed`、`look-faded-down`、`modal--motion`、`site-*`。
- 旧排版名在仓库中出现 443 次（Official 源码 24 个文件、Storybook 40 个文件、Skill 5 个文件，其余为文档）；
  32 个 Official 名字内部引用它们。四个旧 `surface-*` 被 12 个组件引用。
- `@teacss/classes` 的排版合并组是 `/^(?:text|heading)-[1-9]x$/`（`merge.ts:33`）。
- 圆角在 Standard `themes/radius.ts`；字体栈在 `themes/typography.ts` 与 `preflights/reset.ts`，首选 IBM Plex。
- `look-pressed`（`scale:96`）被 `navbar-brand`、`pagination-link` 使用；`look-faded-down` 位移 `translate-y:2`（8px）。
- npm `geist` 1.8.1（2026-10-16 发布）声明 `SIL OPEN FONT LICENSE`，仓库 `vercel/geist-font`。

## 1. 圆角刻度

| 档 | 旧 | 新 |
| --- | --- | --- |
| `rd:7x` / `--radius-7x` | 20px | 24px（`1.5rem`） |
| `rd:8x` / `--radius-8x` | 24px | 32px（`2rem`） |
| `rd:9x` / `--radius-9x` | 32px | 48px（`3rem`） |

1x–6x 不变，仍乘 `--T-radius-factor`。用法规则不变：小件 `rd:1x`、控件 `rd:2x`、表面 `rd:4x`，5x 以上只给营销页
（[圆角规范](official-radius-rules.md) R1）。§3 明确定义的 `material-fullscreen` 使用 `rd:6x`，作为唯一新增材质例外。

## 2. 表面风格

- 新根属性 `data-css-surface`（Q3），只在 `<html>` 上生效，取值 `hairline` 与 `layered`；
  缺省、空值或未知值按 `hairline`。与 `data-css-appearance` 相同：后代上的属性无效，切换无需重新生成。
- Standard 注册两个根条件 `@surface-hairline`、`@surface-layered`，选择器形态与 `@dark`/`@light` 相同
  （根属性匹配，附加特异性 `0,1,0`）。
- 两种风格的含义：

| | 细边（默认） | 分层 |
| --- | --- | --- |
| 页面 | `neutral-100` | `neutral-150` |
| 面板、卡片、分组 | `neutral-100`，1px `neutral-500` 边框 | `neutral-100`，边框透明 |
| 凹陷区（侧栏、工具栏、代码块） | `neutral-150` | `neutral-150` |

- 一个产品只选一种，同一视图不混用。页面底色由使用方写在 `body` 上，例如
  `bg-color:neutral-100 bg-color:neutral-150@surface-layered`。

## 3. Official 表面材质

六种材质，按高低排列，类名为 `material-<名>`（Q1）：`material-surface`、`material-sunken`、`material-tooltip`、
`material-menu`、`material-dialog`、`material-fullscreen`。材质与组件分开命名，组件内部引用材质。材质只引用角色台阶，
不绑定物理色板（Q0）。每种都带 `border-width:1`；边框颜色在无可见边框时为
`transparent`，供强制对比模式画边，并让两种风格的尺寸一致。

| 材质 | 填充 | 边框颜色 | 阴影 | 圆角 |
| --- | --- | --- | --- | --- |
| surface | `neutral-100` | 细边 `neutral-500`；分层 `transparent` | 无 | `rd:4x` |
| sunken | `neutral-150` | `transparent` | 无 | 不设（由组件定） |
| tooltip | `neutral-100` | 浅色 `transparent`、深色 `neutral-500` | `shadow:2x` | `rd:2x` |
| menu | `neutral-100` | `neutral-500` | `shadow:4x` | `rd:4x` |
| dialog | `neutral-100` | 浅色 `transparent`、深色 `neutral-500` | `shadow:5x` | `rd:4x` |
| fullscreen | `neutral-100` | 浅色 `transparent`、深色 `neutral-500` | `shadow:6x` | `rd:6x` |

- 材质不含悬停。可交互卡片由使用方加 `border-color:neutral-600@hover@hover-hover`。
- 材质不设文字颜色；`tooltip-content` 的观感在 T7 目检。
- 控件（`btn`、输入框、`tab`）不用材质，仍按元素选圆角。
- 迁移：`surface-card`、`surface-panel` → `material-surface`；`surface-popup` → `material-menu`；`surface-overlay` → `material-dialog`。
  13 个引用它们的组件随之改写：`card`、`stat-group`、`timeline-box`、`calendar`、`dropzone` → surface；
  `toolbar`、`mockup-code`、`alert` → 按用途取 sunken 或 surface（见计划 T5 的逐个清单）；`dropdown-panel`、
  `popover-content` → menu；`modal`、`sheet` → dialog；`tooltip-content` → tooltip。
  四个旧名删除，不留别名。

## 4. 排版角色

### 4.1 名字与取值

54 个名字：`label-Nx`、`prose-Nx`、`heading-Nx`（N = 1…9），及各自的 `-mono` 变体。字号沿用
`font-size:Nx`（12 14 16 18 20 24 28 36 60px），字距沿用 `letter-spacing:Nx`。

| N | 字号 | label 行高 | prose 行高 | heading 行高 | heading 字重 |
| --- | --- | --- | --- | --- | --- |
| 1x | 12 | 16 | 20 | 16 | 600 |
| 2x | 14 | 20 | 22 | 20 | 600 |
| 3x | 16 | 24 | 26 | 24 | 600 |
| 4x | 18 | 26 | 28 | 24 | 600 |
| 5x | 20 | 28 | 30 | 28 | 600 |
| 6x | 24 | 30 | 32 | 30 | 600 |
| 7x | 28 | 36 | 36 | 36 | 600 |
| 8x | 36 | 40 | 44 | 40 | 600 |
| 9x | 60 | 60 | 68 | 60 | 600 |

- label 行高沿用旧 `text-Nx`；heading 采用上表，其中 2x、3x 分别由 18、22px 调整为 20、24px，字距保持原值。
- prose 的正文档（2x–4x）比值 1.55–1.63；大档逐步收紧。数值在 T6 目检后可调整，调整写回本表。
- label 与 prose 字重 400；每个角色定义 `strong` 的字重：label、prose 为 600，heading 为 700。
- `-mono` 变体：`font-family:mono` 加测量得到的字号修正（每档一个 `font-size` 值或统一 `size-adjust`），使
  Geist Mono 与同档 Geist Sans 的 x 高一致。T1 对 1.7.2 的 400、600、700 字重实测均为 100%，不增加字号修正。
  两族 x 高依次为 0.530、0.534、0.536em，见[字体证据](../plans/geist-font-evidence.md)。
- 角色不带响应式字号。Official 控件（`btn`、`input`、`select`、`textarea` 等）在自身定义里保留"`sm` 以下 16px、
  `sm` 起 14px"，避免 iOS 聚焦放大；控件里写的排版角色字号由控件定义覆盖（Q5）。

### 4.2 合并

`@teacss/classes` 的排版组改为 `/^(?:label|prose|heading)-[1-9]x(?:-mono)?$/`：54 个名字互斥，后写者胜，
与现在 18 个名字的行为相同。

### 4.3 删除与改名

不留别名。升级指南给出下表：

| 删除 | 替代 |
| --- | --- |
| `text-1x` … `text-9x` | 单行写 `label-Nx`，多行写 `prose-Nx` |
| `text-control`、`text-label` | `label-2x`（`text-label` 的 500 字重：写 `font-weight:5x`，或用 `<strong>`） |
| `text-body` | `prose-2x` |
| `text-caption`、`text-dense` | `label-1x` |
| `text-description` | `prose-2x m:0` |
| `text-eyebrow` | `label-1x letter-spacing:[0.12em] text-transform:uppercase` |
| `text-field` | `label-2x font-family:inherit` |
| `prose` | `article`（Q2） |
| `prose-hans`、`prose-hant` | `article-hans`、`article-hant` |

保留：`text-balance`、`text-pretty`、`text-truncate`、`plain-list`、`heading-inherit`。
32 个引用旧名的 Official 名字改写为新名（逐个清单见计划 T4），生成的 CSS 变化列入 baseline fixture 的 `changed`。

## 5. 字体

- 字体栈：`sans` 首选 `'Geist Sans'`，`mono` 首选 `'Geist Mono'`，删除 `'IBM Plex Sans'`、`'IBM Plex Mono'`；
  中文与系统后备不变。`classic` 保留 IBM Plex Serif。
- 自带文件：采用 npm `geist@1.7.2` 的可变 WOFF2，Sans、Mono 各拆为 Latin 与 Latin Extended 两个不重叠子集，
  按 `unicode-range` 加载；`font-display: swap`；原始授权文件以 `OFL.txt` 随包发布。
  1.7.2 于 2026-06-01 发布，满足至少两周要求；1.8.1 于 2026-10-16 发布，本轮不采用。两版都有 100–900 可变字重。
- 后备度量：为系统后备生成带 `size-adjust`、`ascent-override`、`descent-override`、`line-gap-override` 的
  `@font-face`（名字如 `'Geist Sans Fallback'`），插在字体栈的 Geist 之后。数值及适用范围见[字体证据](../plans/geist-font-evidence.md)。
- 按需：preflight 只在生成的 CSS 用到 `sans` 栈时输出 Geist Sans 的 `@font-face`，用到 `mono` 时输出 Geist Mono 的。
  默认 reset 的 `code`、`kbd`、`samp`、`pre` 规则也算用到 `mono`，所以开启 reset 时两族都输出；未被页面文字使用的字体浏览器不会下载。
- 不提供关闭开关（Q6）：Geist Sans 与 Geist Mono 始终随 TeaCSS 发布；要用其他字体的项目自行覆盖
  `--font-family-sans`、`--font-family-mono`，并接受多一次字体下载。
- `url()` 交付：Standard 输出带版本与内容摘要的合法字体 data URL；Runtime 识别并校验这些资源。
  Vite/Astro 使用原生资源生命周期，Rsbuild 在最终 hash 前处理，PostCSS/CLI 按输出路径写独立 WOFF2。
  Bun 在 hash 前确定相对路径，构建后复制字体 sidecar，不改最终 CSS；sidecar 不列入 `BuildOutput.outputs`。
  无目标输出及 Rsbuild 内存开发样式保留 data URL。Vite 内容驱动命名若与资源路径循环依赖且无法稳定则明确报错。
  六宿主与内嵌 Core 的三引擎加载检查核对真实字体请求及摘要，详见[字体证据](../plans/geist-font-evidence.md)。
- Sans 支持 `tabular-nums`，不支持 `slashed-zero` 切换；Mono 的数字本来等宽、零本来带斜线，不含这两个切换特性。
  字体表、HarfBuzz 与浏览器结果见[字体证据](../plans/geist-font-evidence.md)，Skill 如实说明。
- 替换所有写死的 `'IBM Plex Sans'`、`'IBM Plex Mono'`：`typography.ts`、`reset.ts`、`typography.test.ts`、
  `preset-standard/README.md`、v0 合约、`dense-layout-profile.md`、Skill。历史升级指南不改。

## 6. Official 按钮变体

| 类 | 填充 | 文字 | 边框 | 悬停 | 按下 |
| --- | --- | --- | --- | --- | --- |
| `btn--primary` | `primary-900` | `neutral-100` | 无 | `primary-950` | `primary-950`，`inset-shadow:1x` |
| `btn--outline` | `transparent` | `neutral-950` | 1px `neutral-600` | 边框 `neutral-700`，底 `neutral-200` | 底 `neutral-300` |
| `btn--neutral` | `neutral-200` | `neutral-950` | 无 | `neutral-300` | `neutral-400` |
| `btn--minimal` | `transparent` | `neutral-950` | 无 | `neutral-200` | `neutral-300` |
| `btn--general` 等四个 | `<role>-900` | `neutral-100` | 无 | `<role>-950` | `<role>-950`，`inset-shadow:1x` |
| `btn--large` | 尺寸：控件高 48px、`label-4x`、内距 `p-x:6`（T6 目检） | | | | |

- 悬停写 `@hover@hover-hover`；按下写 `@active`，不缩放，颜色与表列内阴影立即生效（无过渡）。悬停文字、背景和边框颜色过渡 100ms，焦点轮廓立即生效。
  primary 已到 950 台阶时，使用与语义按钮一致的内阴影区分按下状态。
- 焦点环沿用现有 `look-ring` 系列，`focused-900`。
- 加载态：需要加载态的按钮以普通 `<span>` 包裹非 spinner 内容，与 `.btn-spinner` 并列，不新增 `btn-label`。
  `aria-busy="true"` 时内容 `opacity:0`、按钮宽度不变，`.btn-spinner` 居中显示；普通按钮仍可直接放文本。
  `aria-disabled` 照旧。
- `look-pressed` 保留（缩放 0.96，触控为主的产品可选用）；`navbar-brand`、`pagination-link` 去掉
  `look-pressed`，改为颜色台阶（`bg-color:neutral-300@active`）。
- 变体只引用角色台阶（Q0）；色板仍由入口与 `<html>` 选择。
- 所有者于 2026-10-19 确认：所有内置可选 primary 色板在明暗模式下的按钮文字均须达到 4.5:1。
  实测采用本表 900/950 与 neutral-100 配方。32 个内置主色板的明暗模式及正常/悬停/按下状态均达标，
  完整整合后，三个引擎各记录 2,008 个样本，最低均为 4.637397:1，均通过 ≥4.5 的断言。

## 7. 动效

- `look-faded-down` 位移由 `translate-y:2`（8px）改为 `translate-y:1`（4px）。
- `modal--motion` 打开时长 200 改为 150。
- `transition-overlay` 保持 150ms ease-out；不加模糊；不从触发点缩放。
- Standard 的 `animation:fade-in-up` 等关键帧属于 animate.css 词表，不改；文档不再推荐它们做界面进场。
- `design.md` 删除 `scale:105` 悬停示例；写明：按下用颜色台阶；悬停换一级台阶约 100ms；进退场与浮层用透明度加
  4px 位移、150ms；图标切换只交叉淡入淡出；分块错开进场只用于营销页首屏。

## 8. `site-cross`

- 新部件 `site-cross`：放在 `site-grid` 的行列交点，`aria-hidden="true"` 由使用方写；尺寸 9px 十字，两条 1px 线，
  颜色通过 `border-color:inherit` 继承直接父级 `site-grid` 的边框色，伪元素继续继承画线；
  `site-cell` 同样继承直接父级边框色，使内部分隔线与十字一致；不改变网格内容的文字颜色。绝对定位在交点中心，逻辑起始方向的位移随 RTL 镜像。
- 不做虚线，不做穿过单元的线。
- `presets.md` site frame 一节写约束：只用于营销页和文档首页；线与十字 `aria-hidden`；最多嵌套一层；
  线用 `neutral-500`，两种模式下可见；不需要线的网格用普通 grid。

## 9. 文档、Skill 与发布

- 升级指南（Skill `upgrading.md` 与 `notes/guides/upgrading-to-0-8.md`）"From 0.8.4"一节，分小节列出：删除与改名
  对照表；圆角三档旧值；字体更换（以及如何用变量换成其他字体）；新材质与对照；按钮变体；根属性。
- Skill：`standard.md`（圆角、密度、字体）、`presets.md`（排版、材质、按钮、site frame、类名总表）、`design.md`
  （表面、排版、动效、圆角用法）、`patterns.md`（手写表面与按钮示例改为材质与变体）、`classes.md`（合并组）。
  遵守 [Skill 写作规范](../guides/maintaining.md#teacss-skill-writing)，示例类名可被引擎识别。
- v0 合约：Standard 圆角、字体、根属性；Official 材质、排版、按钮。v12：新根属性与名字进入稳定级清单。
- 版本 0.8.5；发布后通知 billgo-skills（版本号）与 teasim-astro（迁移）。

## 10. 问题与答复

所有者 2026-10-19 答复 Q0–Q5（原话："Official 不绑定物理颜色，只引用角色台阶。材质和组件分开命名，组件内部引用材质。
prose 改名 article。Q3同意。Q4同意，Q5同意。"）。

| # | 问题 | 答复 |
| --- | --- | --- |
| Q0 | v08 定"颜色永远不进 Official"，材质、按钮变体、`site-cross` 都要带颜色。 | Official 不绑定物理色板，只引用角色台阶（如 `neutral-500`、`primary-800`、`failure-900`）；色板仍由入口与 `<html>` 选择。v08 的规则改写为这一表述（T8）。 |
| Q1 | 材质名 `tooltip`、`menu` 与现有组件同名。 | 材质与组件分开命名：`material-surface`、`material-sunken`、`material-tooltip`、`material-menu`、`material-dialog`、`material-fullscreen`；组件内部引用材质。 |
| Q2 | 新 `prose-Nx` 与文章容器 `prose` 同族。 | `prose` 改名 `article`，与 `article-hans`、`article-hant` 一族；`prose-Nx` 只是排版角色。 |
| Q3 | 根属性名。 | `data-css-surface`，取值 `hairline`、`layered`。 |
| Q4 | `text-description`、`text-eyebrow`、`text-field`。 | 三个都删除，替代写法见 §4.3。 |
| Q5 | 控件在 `sm` 以下的 16px。 | 控件在自身定义里保留小屏 16px（§4.1）。 |
| Q6 | 自带字体的关闭方式与 `url()` 解析。 | 不提供关闭开关；项目自行覆盖字体变量并接受额外下载。`url()` 解析由 T1 原型实测后定，属实现细节。 |

## 11. 验收

| # | 可观察结果 |
| --- | --- |
| A1 | `rd:7x`、`rd:8x`、`rd:9x` 生成 24/32/48px（乘 `--T-radius-factor`）；1x–6x 字节不变。 |
| A2 | `<html data-css-surface="layered">` 时 `@surface-layered` 生效，缺省、空值、未知值按 `hairline`；后代属性无效。 |
| A3 | 六种材质在两种风格、浅深两种模式下的填充、边框颜色、阴影、圆角符合 §3 表；强制对比模式下每种材质有可见边框（浏览器矩阵）。 |
| A4 | 54 个排版名生成 §4.1 的字号、行高、字重；`cn("label-2x", "prose-3x-mono")` 只保留后者。 |
| A5 | §4.3 的 17 个旧名与 `prose`、`prose-hans`、`prose-hant` 不再匹配，有拒绝测试；Official 与 Storybook 中无残留。 |
| A6 | 生成的 CSS 用到 `sans` 时含 Geist Sans 的 `@font-face`（两个子集、`unicode-range`、`swap`）；默认 reset 给 `code`、`kbd`、`samp`、`pre` 使用 `mono` 栈，因此开启 reset 时两族都输出，去掉 reset 后只用 `sans` 时不含 Geist Mono；覆盖字体变量后 Geist 的 `@font-face` 照常输出。六种宿主的示例构建后字体文件可加载（浏览器网络记录）。 |
| A7 | 仓库中除历史升级指南外不再出现 `IBM Plex Sans`、`IBM Plex Mono`。 |
| A8 | 九个按钮类的悬停、按下、焦点、禁用、加载态符合 §6；按下不缩放；加载态宽度不变（浏览器矩阵测宽）；每个变体文字对比度 ≥ 4.5:1（两种模式）。 |
| A9 | `look-faded-down` 位移 4px，`modal--motion` 150ms；`navbar-brand`、`pagination-link` 按下不缩放。 |
| A10 | `site-cross` 在交点居中，颜色与线一致，两种模式可见。 |
| A11 | `bun run verify`、`bun run check:browser` 通过；Skill 链接与示例检查通过；升级指南含 §9 列出的各小节。 |


## 后续规范补齐

加载延迟、无悬停按下反馈、sheet 与图标默认动效、Storybook 外壳及示例语义见
[Standard design follow-through](standard-design-follow-through.md)。它细化本规格的默认行为；
primary-900 对比度方案和 `btn--large` 几何保持不变。
