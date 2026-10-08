---
source: v05-enterprise-data-color-profile
status: accepted
priority: P1
target-version: 0.8.0
release: withheld
---

# 数据密集型界面的用色契约与 chart 色板

来源：[提案 v05](../proposals/v05-enterprise-data-color-profile.md)，方向与信号色于
2026-10-08 确认。本规格把提案的七条原则写成可验证的契约，分两期：第一期是文档、
Storybook 与守门（不改 CSS 输出，可随 0.7.x 发布）；第二期是 `chart` 变量组（新增输出，
目标 0.8.0）。`accepted` 表示契约已确认，不表示已实现。编写时基线 `bc7577f8`，根版本 0.7.1。

## 1. 目标与范围

给高信息密度的企业界面一套固定的用色规则：界面只有一个信号色和四个状态色，
框架靠中性色的明度分层，透明度只用于叠在变化底色上的三处，数据可视化有独立色板。
不改任何色系的数值，不加阶，不加角色，不引入语义别名层。

包含：用色契约与守门、表面层级约定、`chart` 变量组、Storybook density 页与 palette
chart 分区、对比度矩阵、文档与 Skill。不包含：控件密度与尺寸、图表组件、运行时生成器、
Official 新增带颜色的结构名（Official 保持无色，见
[跨框架样式提案](../proposals/v01-official-cross-framework-styles.md)）。

## 2. 用色契约

### 2.1 组件只写角色

组件、故事、文档示例和 Skill 一律写 `<role>-<step>`：`primary-800`、`neutral-950`、
`failure-900`。色系名只出现在根配置列表（`@primary "lime"`）、`chart` 变量定义和
palette 页。审计规则：Official 故事与 Storybook 外壳中不得出现 `<family>-<step>` 形式的
类名（`family` 为 32 个色系名之一），`neutral-*` 等角色除外。

### 2.2 颜色预算

| 角色 | 允许的级 | 用途 |
| --- | --- | --- |
| `neutral` | 全部 12 级 | 100/150 背景，200/300/400 元素底、悬停、按下，500/600/700 边框，800/850 第三级文字与图标，900/950 文字 |
| `primary` | 800、850、900、950；100 仅作实色上的文字 | 可操作、选中、当前项、链接、焦点 |
| `success / warning / failure / general` | 同 `primary` | 仅表达状态 |
| `focused` | 900 | 焦点环 |

`primary` 与四个状态色的 150–700 级不进入界面；选中淡底用透明度（2.4）。
现有 `scripts/official-color-discipline.test.mjs` 扩展为覆盖五个角色，并改为：
150–700 一律拒绝；950 只允许 `text-color:`，不允许 `bg-color:` / `border-color:`。

### 2.3 实色对随主色明暗分两组

同一个实色写法不能同时适用于深色主色和亮色主色：

| 主色类型 | 示例色系 | 实色 / 按下 | 实色上的文字 |
| --- | --- | --- | --- |
| 深色（900 级亮度 ≤ 0.6） | `ink blue indigo red jade` | `primary-900` / `primary-850` | `primary-100` |
| 亮色（800 级亮度 ≥ 0.75） | `lime amber yellow mint sky` | `primary-800` / `primary-850` | `primary-950` |

企业配置档的主色是 `lime`，其组件按亮色组书写；库默认 `ink` 与 Official 故事按深色组。
在同一组内换主色只改根配置一行；跨组切换需要同时改实色对，文档必须说明这一点。
`gen:vocab` 的色系元数据新增 `solidText: "100" | "950"` 字段，按 800 级亮度自动判定，
供 Storybook 与 Skill 生成表格，不生成新的 CSS。

### 2.4 透明度只用在三处

| 用途 | 写法 | 理由 |
| --- | --- | --- |
| 选中行、选中单元格 | `bg-color:primary-800/16`；当前焦点行 `/24` | 叠在表格任一底色上，且不动用 150–400 |
| 禁用文字 | `neutral-900/60` | 在白底与选中行上保持同一比例 |
| 遮罩 | `neutral-950/32` | 现有约定 |

分割线、边框、表头底边用固定级（`neutral-500/600/700`），不迁移现有 `neutral-500`。
两档透明度的最终数值由 §9 的矩阵在三引擎实测后定稿，本规格给出的是起点。

### 2.5 高密度界面用途表

| 用途 | 写法 |
| --- | --- |
| 主文字 / 次要 / 第三级（占位、图标默认） | `neutral-950` / `neutral-900` / `neutral-800` |
| 禁用 | `neutral-900/60` |
| 链接 | `text-color:primary-900`，`decoration-line:underline@hover` |
| 主按钮 | 按 2.3 的实色对 |
| 次按钮 | `bg-color:neutral-100 border-color:neutral-600 text-color:neutral-950`，悬停 `neutral-150` |
| 选中行 / 当前焦点行 | `bg-color:primary-800/16` / `/24` |
| 当前导航项 | `bg-color:neutral-200 text-color:primary-900` |
| 表头、工具栏 | `bg-color:neutral-150 border-b-color:neutral-500` |
| 焦点 | `outline-color:focused-900`，显式 `outline-style` 与宽度 |
| 状态文字 / 状态实色 | `<state>-900` / 按 2.3 的实色对 |
| 图标 | 默认 `neutral-800`，悬停 `neutral-950`，选中 `primary-900` |

## 3. 表面层级约定

| 层 | 浅色 | 深色 |
| --- | --- | --- |
| 页面底 | `neutral-150` | `neutral-200` |
| 面板、表格、表单 | `neutral-100` | `neutral-150` |
| 下沉区 | `neutral-150` | `neutral-100` |
| 浮层 | `neutral-100` + `shadow:4x` | `neutral-200` + `shadow:4x` |

面板靠明度浮出，不加边框；`surface-card/panel/popup/overlay` 保持现状，
高密度界面不使用 `surface-card/panel` 的边框，用 `rd:*` 加上表背景。
Official 不新增带颜色的名称，层级组合由消费端 recipe 承担，TeaCSS 在 density 页演示。
深色页面底取 200 还是 150 由 §9 实测后定稿。

## 4. chart 变量组（第二期，0.8.0）

### 4.1 名称与值

Standard 主题新增 `chart` 组，经 `theme-variables.ts` 扁平化为 `--chart-<scheme>-<n>`：

| 方案 | 变量 | 值来源 |
| --- | --- | --- |
| 分类 `cat` | `--chart-cat-1` … `-8` | 引用色系变量 `var(--color-<family>-900)`，深色模式随色系自动翻转 |
| 顺序单色相 `seq-<family>` | `--chart-seq-<family>-1` … `-N` | 同色系 200 → 950 在 OKLab 中插值，按模式各算一套 |
| 顺序多色相 `seq-<name>` | 同上 | 规格附录 A 的 2–3 组锚点 |
| 发散 `div-<name>` | `--chart-div-<name>-1` … `-N` | 两个色系的 900 级夹 `neutral-150` 中点，按模式各算一套 |

- 分类色系：从提案候选 `indigo teal gold plum sky crimson grass brown` 中按 OKLab 色相
  间距和色盲模拟（deuteranopia、protanopia）选 8 个并排序，排除 `lime` 与四个状态色默认色系。
  最终列表写入附录 A，由脚本 `scripts/gen-chart.mjs` 生成并由 `check:generated` 守护。
- 步数：生成器接受 3–20，默认 7；内置变量只预生成 3、5、7、9 四档，
  更多步数由产品在 `@custom` 中声明或在规格扩展后新增，避免变量表膨胀。
- 顺序单色相默认提供 `blue teal indigo plum amber`（排除 `lime` 和状态默认色系中的 `red/jade`
  以外的色系可在后续扩展），多色相与发散各两组，见附录 A。

### 4.2 消费与输出

- 引用用现有变量语法：`fill:$chart-cat-1`、`bg-color:$chart-seq-blue-3`、
  `stroke:$chart-div-temp-5`，解析为 `var(--chart-…)`。
- `preflight: "on-demand"` 下，被引用的 `--chart-*` 与其依赖的 `--color-*` 一并输出；
  `preflight: true` 输出全部；`false` 不输出。
- `gen:vocab` 把 `chart` 变量登记为变量词汇（与 `$shadow-*` 同类），补全与语言服务能列出。
- 界面组件不得引用 `chart` 变量；2.2 的守门规则同时拒绝 Official 故事中的 `$chart-`。

## 5. Storybook

- concepts 下新增 `density` 页（story ID `concepts-density--density`，排在 `palette` 之后）：
  用同一组页面底、面板、表格（含斑马行、选中行、焦点行）、表单、工具栏，
  按 §2–§3 书写，并提供 primary 切换预览（`ink` 与 `lime` 两档）。
  页面注明深色主色与亮色主色的实色对差异。
- palette 页新增 chart 分区：分类色一行，顺序与发散各若干行，色块可复制变量名。
- 注册点同 brands 页先例：`.storybook/preview.tsx` 排序、`navigation-baseline.json`、
  `navigation.ts`、`audit-story-learning.mjs`、`audit-story-structure.test.mjs` 计数、`index.css`
  的 `@source` 排除。

## 6. 文档与 Skill

- README、Standard README、Official README：用色预算、实色对、透明度三处、层级表。
- Skill：`standard.md` 的 Choosing a step 改为 2.2 的预算表；`setup.md` 增加企业配置档
  示例；`patterns.md` 的按钮示例按 2.3 分两组给出；`upgrading.md` 记录 `chart` 变量。
  主参考总量须保持在 100,000 字节以内，新增内容需等量精简。
- v0 契约在实现后记录 `chart` 组、层级约定与实色对规则。

## 7. 文件责任

| 范围 | 入口 |
| --- | --- |
| 守门 | `scripts/official-color-discipline.test.mjs`（五角色、950 仅文字、色系名、`$chart-`） |
| 对比度矩阵 | `packages-presets/preset-standard/tests/theme-browser-contrast.ts`：加入 2.5 全部用途对，`primary` 以 `ink` 与 `lime` 各跑一轮 |
| chart 生成 | `scripts/gen-chart.mjs`、`packages-presets/preset-standard/src/themes/chart.ts`（生成物）、`theme-variables.ts`、`preflights/theme.ts` 的 on-demand 依赖 |
| 词汇 | `stories/standard/_vocab/categories.ts`、`gen-vocab` 的 `solidText` 元数据、`preset-autocomplete.test.mjs` |
| Storybook | `stories/concepts/density/`、`stories/concepts/colors/ColorsPalette.tsx` chart 分区、注册点 |
| 文档与 Skill | §6 所列文件 |

## 8. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. 守门与矩阵 | 扩展 discipline 测试；对比度矩阵加入用途对（ink、lime 两轮） | 现有故事通过；矩阵三引擎通过 | 0.7.x |
| 2. density 页与文档 | density 页、README、Skill、实色对说明 | Storybook 审计、Skill 预算、浏览器检查 | 0.7.x |
| 3. 透明度与层级实测 | 在 density 页按三引擎测 `/16 /24` 与深色页面底 | 记录数值，更新本规格 §2.4、§3 | 随 2 |
| 4. chart 生成 | `gen-chart.mjs`、`chart.ts`、theme 变量、on-demand 依赖、词汇与补全 | `check:generated`、Standard 测试、on-demand 输出测试 | 0.8.0 |
| 5. palette chart 分区与 v0 契约 | Storybook、契约、升级说明 | 审计与链接检查 | 0.8.0 |

步骤 1–3 不改 CSS 输出，可先合入 master 并随 0.7.x 发布；步骤 4 起升版 0.8.0。
发布仍需用户另行明确要求。

## 9. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| C01 | Official 故事与外壳扫描 | 无色系名类名；primary 与状态色无 150–700；950 只在 `text-color:`；无 `$chart-` |
| C02 | 对比度矩阵，primary = ink | 2.5 全部用途对在浅色与深色下文字 ≥ 4.5:1、图标与焦点 ≥ 3:1 |
| C03 | 对比度矩阵，primary = lime | 同上；实色对为 800 + 950 |
| C04 | density 页三引擎 | 选中行 `/16` 与焦点行 `/24` 在 100、150 底上可区分；深色页面底与面板层级可辨；记录实测值 |
| C05 | `chart` 变量 | 四档步数变量存在；分类色 8 个且色相间距与色盲模拟记录在附录 A；深色模式分类色随色系翻转 |
| C06 | on-demand 输出 | 只引用 `$chart-cat-1` 时输出该变量及其 `--color-*` 依赖，不输出其他 chart 变量 |
| C07 | 词汇与补全 | `$chart-*` 可补全；`check:generated` 通过；Skill 预算内 |
| C08 | 文档 | 实色对两组说明、企业配置档示例、层级表、透明度三处均有记录，链接检查通过 |

## 10. 完成状态与开放事项

- 当前：规格已接受，未实施。
- 由实测定稿：选中与焦点行透明度；深色页面底 200 或 150；分类色 8 个的最终顺序。
- 由用户决定：步骤 1–3 是否随下一个 0.7.x 发布，还是与 chart 一起等 0.8.0。

## 附录 A：chart 方案锚点（待生成脚本定稿）

| 方案 | 锚点 |
| --- | --- |
| `cat` | 候选 `indigo teal gold plum sky crimson grass brown`，各 900 级，顺序由色相间距与色盲模拟决定 |
| `seq-<family>` | `<family>-200 → <family>-950` |
| `seq-warm` | `amber-200 → tomato-800 → plum-950` |
| `seq-cool` | `sky-200 → blue-800 → indigo-950` |
| `div-temp` | `blue-900 → neutral-150 → tomato-900` |
| `div-growth` | `plum-900 → neutral-150 → teal-900` |
