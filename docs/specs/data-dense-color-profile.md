---
source: v05-enterprise-data-color-profile
status: accepted
priority: P1
target-version: 0.7.2
release: withheld
---

# 数据密集型界面的用色契约

来源：[提案 v05](../proposals/v05-enterprise-data-color-profile.md)，方向与信号色于
2026-10-08 确认。本规格把提案的七条原则写成可验证的契约。全部内容都是向后兼容的新增，
目标版本 0.7.2（用户 2026-10-09 决定：无破坏性更新，不升 0.8.0）。`accepted` 表示契约已确认，不表示已实现。编写时基线 `bc7577f8`，根版本 0.7.1。

## 1. 目标与范围

给高信息密度的企业界面一套固定的用色规则：界面只有一个信号色和四个状态色，
框架靠中性色的明度分层，透明度只用于叠在变化底色上的三处，图表直接写色系而不经过角色。
不改任何色系的数值，不加阶，不加角色，不加变量组，不引入语义别名层。

包含：用色契约与守门、表面层级约定、图表用色约定、Storybook density 页、对比度矩阵、
文档与 Skill。不包含：控件密度与尺寸、图表组件、`chart` 变量组或生成脚本（用户 2026-10-09
决定：图表直接用色系，不单独生成变量）、Official 新增带颜色的结构名（Official 保持无色，见
[跨框架样式提案](../proposals/v01-official-cross-framework-styles.md)）。

## 2. 用色契约

### 2.1 界面只写角色，图表只写色系

界面组件、故事、文档示例和 Skill 一律写 `<role>-<step>`：`primary-800`、`neutral-950`、
`failure-900`。色系名只出现在三处：根配置列表（`@primary "lime"`）、图表（§4）和 palette 页。
审计规则：Official 故事与 Storybook 外壳中不得出现 `<family>-<step>` 形式的类名
（`family` 为 32 个色系名之一），`neutral-*` 等角色除外；density 页的图表示例是唯一例外，
以 `data-chart` 容器标记，审计只在该容器内放行色系名。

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
两档透明度两种模式共用，最终数值由 §9 的矩阵在三引擎实测后定稿，本规格给出的是起点。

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

每层一个色号，两种模式共用；模式切换由色板的浅色表与深色表负责（用户 2026-10-09 决定：
深色不对就调色板，不在用法里换色号）。

| 层 | 写法 |
| --- | --- |
| 页面底 | `neutral-150` |
| 面板、表格、表单 | `neutral-100` |
| 下沉区 | `neutral-150` |
| 浮层 | `neutral-100` + `shadow:4x` |

面板靠明度浮出，不加边框；`surface-card/panel/popup/overlay` 保持现状，
高密度界面不使用 `surface-card/panel` 的边框，用 `rd:*` 加上表背景。
Official 不新增带颜色的名称，层级组合由消费端 recipe 承担，TeaCSS 在 density 页演示。
若 §9 实测发现深色下 150 与 100 拉不开，记录为 gray 深色值的调整项，另行提案，本规格不改数值。

## 4. 图表用色约定

图表不经过角色，直接写色系：`fill-color:indigo-900`、`stroke-color:teal-900`、
`bg-color:indigo-300`。色系变量 `--color-<family>-<step>` 已按模式翻转，深色模式下不需要
任何额外写法；图表库需要原始色值时读取同名变量。不新增变量组、生成脚本或运行时生成器。

| 方案 | 写法 | 约束 |
| --- | --- | --- |
| 分类 | 不同色系各取 900 级 | 排除 `lime` 与状态默认色系 `jade amber red blue`；推荐顺序见附录 A |
| 顺序 | 同一色系从浅到深取级，如 `indigo-300 → indigo-900` | 每级一步，步数由产品按级数选；更多步用 `/alpha` 或 `[value]` |
| 发散 | 两个色系的 900 级夹 `neutral-150`，如 `indigo-900 → neutral-150 → crimson-900` | 两端色系取自分类推荐表 |

图表色不受 2.2 的级数限制；界面组件不得写色系名（2.1）。推荐顺序只写在文档与 density
页，不进入代码。

## 5. Storybook

- concepts 下新增 `density` 页（story ID `concepts-density--density`，排在 `palette` 之后）：
  用同一组页面底、面板、表格（含斑马行、选中行、焦点行）、表单、工具栏，
  按 §2–§3 书写，并提供 primary 切换预览（`ink` 与 `lime` 两档）。
  页面注明深色主色与亮色主色的实色对差异，并附一个 `data-chart` 容器内只写色系的
  小型图表或图例示例（分类一行、顺序一行、发散一行）。
- 注册点同 brands 页先例：`.storybook/preview.tsx` 排序、`navigation-baseline.json`、
  `navigation.ts`、`audit-story-learning.mjs`、`audit-story-structure.test.mjs` 计数、`index.css`
  的 `@source` 排除。

## 6. 文档与 Skill

- README、Standard README、Official README：用色预算、实色对、透明度三处、层级表、
  图表直接写色系的约定。
- Skill：`standard.md` 的 Choosing a step 改为 2.2 的预算表并加一段图表用色；`setup.md`
  增加企业配置档示例；`patterns.md` 的按钮示例按 2.3 分两组给出。
  主参考总量须保持在 100,000 字节以内，新增内容需等量精简。
- v0 契约在实现后记录层级约定、实色对规则与"界面写角色、图表写色系"的边界。

## 7. 文件责任

| 范围 | 入口 |
| --- | --- |
| 守门 | `scripts/official-color-discipline.test.mjs`（五角色、950 仅文字、色系名、`data-chart` 例外） |
| 对比度矩阵 | `packages-presets/preset-standard/tests/theme-browser-contrast.ts`：加入 2.5 全部用途对，`primary` 以 `ink` 与 `lime` 各跑一轮 |
| 词汇 | `gen-vocab` 的 `solidText` 元数据、`preset-autocomplete.test.mjs` |
| Storybook | `stories/concepts/density/`、注册点 |
| 文档与 Skill | §6 所列文件 |

## 8. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. 守门与矩阵 | 扩展 discipline 测试；对比度矩阵加入用途对（ink、lime 两轮） | 现有故事通过；矩阵三引擎通过 | 0.7.2 |
| 2. density 页与文档 | density 页（含图表示例）、README、Skill、实色对说明、图表约定 | Storybook 审计、Skill 预算、浏览器检查 | 0.7.2 |
| 3. 透明度与层级实测 | 在 density 页按三引擎、两种模式测 `/16 /24` 与层级差 | 记录数值，更新本规格 §2.4；层级不足记为色板调整项 | 随 2 |
| 4. v0 契约与升级说明 | 契约记录层级、实色对与角色/色系边界 | 链接检查 | 0.7.2 |

全部步骤完成并通过针对性检查后升版 0.7.2；发布仍需用户另行明确要求。

## 9. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| C01 | Official 故事与外壳扫描 | 无色系名类名（`data-chart` 容器内除外）；primary 与状态色无 150–700；950 只在 `text-color:` |
| C02 | 对比度矩阵，primary = ink | 2.5 全部用途对在浅色与深色下文字 ≥ 4.5:1、图标与焦点 ≥ 3:1 |
| C03 | 对比度矩阵，primary = lime | 同上；实色对为 800 + 950 |
| C04 | density 页三引擎 | 选中行 `/16` 与焦点行 `/24` 在 100、150 底上、两种模式下可区分；页面底与面板两种模式下层级可辨，否则记录为色板调整项；记录实测值 |
| C05 | density 页图表示例 | 只写色系，不写角色；不含 `lime` 与 `jade amber red blue`；深色模式随色系翻转 |
| C06 | 词汇与 Skill | `solidText` 元数据生成；`check:generated` 通过；Skill 预算内 |
| C07 | 文档 | 实色对两组说明、企业配置档示例、层级表、透明度三处、图表约定均有记录，链接检查通过 |

## 10. 完成状态与开放事项

- 当前：规格已接受，未实施。
- 由实测定稿：选中与焦点行透明度（两种模式共用一档）。
- 可能的后续：深色 gray 150/100 层级不足时的色板调整，另行提案。
- 由文档编写时定稿：附录 A 分类色的推荐顺序。

## 附录 A：图表推荐配色（文档用，不进入代码）

| 方案 | 推荐 |
| --- | --- |
| 分类 | `indigo teal gold plum sky crimson grass brown` 各 900 级；顺序按 OKLab 色相间距与色盲模拟（deuteranopia、protanopia）排定并在文档中说明 |
| 顺序 | `indigo-300 → indigo-900`；其他色系同理 |
| 发散 | `indigo-900 → neutral-150 → crimson-900`；`plum-900 → neutral-150 → teal-900` |
