---
source: v09-official-dense-table-form
status: done
priority: P1
target-version: 0.8.0
---

# Official 密集表格与表单契约

来源：[提案 v09](../proposals/v09-official-dense-table-form.md)，四项内容于 2026-10-09 确认。本规格把提案
写成可验证的契约，依赖 v07、v08 已实现（`compact` 上下文、外观规则、`look-ring-inset`）。
§3 的深色模式部分（W2b）于 2026-10-09 由用户决定执行。编写时基线 `2a0576a3`，根版本 0.7.2。

## 1. 行随密度

### 1.1 变量

`--teacss-official-row-p-block`：表格单元格的块向内距。默认 `calc(var(--spacing)*1.5)`（6px）；
`compact` 设为 `calc(var(--spacing)*0.5)`（2px）。

### 1.2 改写

| 名字 | 改为 |
| --- | --- |
| `table` | `p-y:1.5@[:where(&)_:is(th,td)]` 改为 `p-y:[var(--teacss-official-row-p-block,calc(var(--spacing)*1.5))]@[:where(&)_:is(th,td)]`；其余不变 |
| `compact` | 对象体增加 `--teacss-official-row-p-block: calc(var(--spacing) * 0.5)` |

### 1.3 结果

| 场景 | 行高（含 1px 线） |
| --- | --- |
| 默认文字行 | 33（20 行高 + 12 内距 + 1） |
| 默认行放 24px 控件，单元格 `p-y:1` | 33 |
| `compact` 文字行 | 25（20 + 4 + 1） |
| `compact` 行放 24px 控件，单元格 `p-y:0` | 25 |
| `compact` 表头 | 25 |

原型（2026-10-09，Chromium）：默认 33、`compact` 文字行 25；`compact` 行放按钮不写 `p-y:0` 时为 29，
故有"控件单元格写 `p-y:0`"这条。

## 2. 浮层用 surface

| 名字 | 现状 | 改为 |
| --- | --- | --- |
| `modal` | `surface-card`（`rd:4x border-width:1`） | `surface-overlay rd:4x`（`border-width:1 shadow:5x`，圆角保留 8px） |
| `sheet` | `border-width:1` | `surface-overlay`（sheet 无圆角，不加） |
| `dropdown-panel` | `rd:4x border-width:1` | `surface-popup`（加 `shadow:4x`） |
| `popover-content` | `rd:4x border-width:1` | `surface-popup` |
| `tooltip-content` | `rd:2x border-width:1` | 加 `shadow:4x`，圆角保留 4px（小面不改为 8px，是 surface-popup 的记录在案的例外） |

边框全部保留，forced-colors 下仍有边（better-ui 规则）。这是视觉改动，不进字节等价夹具。

## 3. 深色模式阴影

### 3.1 实测（已完成，Chromium，1280 宽）

面板 `neutral-100` 放在页面 `neutral-150` 上，取面板下方 6px 处与下方 50px 处的亮度对比：

| 变体 | 浅色 | 深色 |
| --- | --- | --- |
| 无阴影 | 1.000 | 1.000 |
| `shadow:4x` | 1.073 | 1.020 |
| `shadow:5x` | 1.280 | 1.028 |
| `shadow:6x` | 1.415 | 1.028 |
| `shadow:4x` + `shadow-color:[rgb(0_0_0/0.6)]` | 2.980 | 1.087 |
| `shadow:4x` + `shadow-color:[rgb(255_255_255/0.1)]` | 1.000 | 1.209 |

深色模式下面板本身比页面暗（L 0.178 对 0.213，对比 1.074，方向为面板更暗）。

### 3.2 W2b（可选，待决定）

Standard 的 `shadow:<key>` 改为引用 preflight 变量 `--shadow-<key>`（与 `drop-shadow` 同一做法），
`modes.ts` 的深色模式覆盖为同几何、颜色改为深度层 `rgb(0 0 0 / 0.6)` 加一层
`0 0 0 1px rgb(255 255 255 / 0.08)` 高光。验收：§3.1 的测法下，深色 `shadow:4x` 边缘对比 ≥ 1.2，
浅色数值不变。不做 W2b 时，§2 在深色模式下只有边框区分层级，规格记录此限制。

## 4. 横排表单

### 4.1 `field-group--inline`

| token | 作用 |
| --- | --- |
| `grid-columns:[max-content_minmax(0,1fr)]@[.field-group&]` | 两列：标签按内容宽，控件填满 |
| `ali:center@[.field-group&]`、`gap-x:4@[.field-group&]`、`gap-row:3@[.field-group&]` | 标签与控件垂直居中；列距 16，行距 12 |
| `d:contents@[.field-group&_>_.field]` | `field` 的子项直接参与网格 |
| `grid-column:1@…_>_.field_>_.field-label`、`text-align:end@…`、`d:inline-flex@…`、`ali:center@…`、`juc:end@…`、`min-h:8@…` | 标签右对齐，高度对齐 32px 控件 |
| `grid-column:2@[.field-group&_>_.field_>_:not(.field-label)]` | 控件、`field-hint`、`field-error` 进第二列 |
| `grid-column:2@[.field-group&_>_.field-row]` | 复选、单选行进第二列 |
| `grid-column:[1/-1]@[.field-group&_>_.field-legend]` | 图例跨两列 |

逻辑属性，RTL 下标签在右、控件在左。`compact` 容器内标签 `min-h` 读 `--teacss-official-control-size`，
与 24px 控件对齐。

原型（2026-10-09）：两个字段的标签右缘 x 相同、输入框左缘 x 相同、各行 y 对齐；`gap-y` 与
`grid-column:1/-1` 不是 Standard 名字，规格写 `gap-row` 与 `grid-column:[1/-1]`。

## 5. 表头排序

| 名字 | 展开 | 说明 |
| --- | --- | --- |
| `table-sort` | `pos:relative p-e:7 cursor:pointer user-select:none chevron-down pos:absolute@::after i-e:3@::after i-t:50%@::after translate-y:-50%@::after opacity:40@::after` | 表头部件；行尾留 28px，箭头 12px 居中、40% 表示可排序 |
| `table-sort--ascending` | `opacity:100@::after rotate:225@::after` | 外观 |
| `table-sort--descending` | `opacity:100@::after rotate:45@::after` | 外观 |

使用方：`<th aria-sort="ascending" class="table-sort table-sort--ascending@aria-[sort=ascending] table-sort--descending@aria-[sort=descending]">`。
原型：`aria-sort="ascending"` 时 `::after` 为 225deg、不透明度 1；无排序时 45deg、0.4。

不新增：选中行（v05 §2.2，`bg-color:primary-200`，颜色即信号）；可编辑单元格聚焦框
（`td` 写 `look-ring-inset@focus-within`，三条声明，已有名字）。两者写进 Skill 与 README。

## 6. 守门

- 字节等价夹具：`tests/baseline.test.ts` 的清单。`table`、`compact`（CSS 文本变化，值不变）、
  `modal`、`sheet`、`dropdown-panel`、`popover-content`、`tooltip-content`（视觉改动）列入 `changed`；
  `field-group--inline`、`table-sort`、`table-sort--ascending`、`table-sort--descending` 列入 `added`；无删除。
- 纪律测试：`table-sort--*` 加入 `official-look-names.mjs`；`field-group--inline` 满足修饰符准入（子部件选择器）。
- 浏览器矩阵（`check-official-browser.mjs`）：
  - 密度轮加表格：默认文字行 33、`compact` 文字行 25、`compact` 行内 24px 控件单元格 `p-y:0` 为 25、
    `compact` 表头 25，375 与 1280 宽，preflight 路由。
  - 新增 surfaces 轮：§3.1 的测法，浅色 `surface-popup` 边缘对比 ≥ 1.07、`surface-overlay` ≥ 1.25；
    深色按 W2b 决定（做：≥ 1.2；不做：只记录数值，不断言）。
  - 横排表单：标签右缘与控件左缘各自相等；RTL 下镜像。
- 既有门禁：`bun run verify`、`check:browser`。

## 7. 文档、Storybook 与 Skill

- README：表格段加密度行与 `p-y:0`；浮层段说明 surface 组合；表单段加 `field-group--inline`；
  表头排序段；目录同步。
- Storybook：`table` 页加 `compact` 表与排序表头；`field` 页加横排表单；`modal`、`dropdown`、`popover`、
  `tooltip` 样本不改写法（组合在组件内）；density 页的表格用 `compact` 并把行内按钮单元格改 `p-y:0`。
- Skill：`presets.md` 表格、表单、浮层三处；`standard.md:69` 表格行一行加 `compact` 行；预算 150,000 / 18,000。
- 升级指南"下一版本"节：浮层阴影为视觉变化；`compact` 现在也压表格行。

## 8. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| D01 | 表格行高四种场景 | §1.3 数值，三引擎 |
| D02 | 浮层 surface | 五个名字含对应 `shadow:*`；边框保留；浅色边缘对比达标 |
| D03 | 深色阴影 | W2b 做：≥ 1.2；不做：记录数值 |
| D04 | `field-group--inline` | 标签右缘、控件左缘各自对齐；RTL 镜像；`compact` 内标签高 24 |
| D05 | `table-sort` | 三态 `::after` 旋转与不透明度；纪律测试通过 |
| D06 | 夹具与纪律 | 清单一致；无漂移 |
| D07 | 文档 | README、Skill 预算、升级指南、Storybook 登记 |
| D08 | 门禁 | `bun run verify` 退出码 0；`check:browser` 三引擎通过 |

## 9. 完成状态与开放事项

- 2026-10-09：已实现（含 W2b），未发布，版本待定。`bun run verify` 通过（12,143 测试）；`bun run check:browser`
  三引擎通过（Official 79 路由、12,783 断言；Chromium 153.0.8010.12、Firefox 155.0、WebKit 26.6）。
  新增两轮浏览器检查：密度轮量表格四种行高与横排表单对齐；surfaces 轮在两种外观下量五个浮层的边缘对比，
  深色 `surface-overlay` 与 `modal` ≥ 1.2、`surface-popup`、`dropdown-panel`、`popover-content` ≥ 1.07。
- 与规格的偏差：
  - W2b 没有走 preflight 变量 `--shadow-<key>`，而是在 Standard 的外阴影每层颜色外包一层
    `var(--shadow-ambient, <原字面值>)`，深色模式把 `--shadow-ambient` 设为 `rgb(255 255 255 / 0.12)`
    （比实测的 10% 多留余量），浅色不设。原因：把整条阴影挪到根变量会让 `shadow-color:` 的元素级重着色失效，
    规格要求的"浅色计算值不变、`shadow-color:` 仍优先"只有这个写法同时满足。为此 `theme.modes.<mode>`
    新增 `preflightBase` 字段，由主题 preflight 按模式输出。inset 与 text 阴影不变。
  - `compact` 的表头与行同高（25），按规格的"是"实现。
  - `field-group--inline` 的列距用 `gap-column:4`（规格写的 `gap-x` 不是 Standard 名字）。
- 2026-10-09 修订（用户在 Storybook 中发现）：§1 的 24px 行取消。`compact` 表格里 24px 按钮放进 25px 行，
  上方留白 0、按钮边框与行线贴合，看起来撑破了行。用户决定行保持 32px，`compact` 只管控件。
  实现改为：单元格 `p-y:1`（4px）加最小高度 `h:[calc(var(--spacing)*8_+_1px)]`（单元格是 border-box，
  32 加行线），删除 `--teacss-official-row-p-block`。结果：纯文字行与放 24px 控件的行都是 33；
  按钮上 4、下 5；`compact` 加在表格或单个单元格上都成立，不再需要 `p-y:1` 或 `p-y:0`。
  没有行线的末行也是 33。浏览器矩阵的密度轮改为断言这些值，三引擎通过（79 路由、12,799 断言）。
- 开放：`toast` 安全区值是否进 Standard 命名值；`@in-[attr]`。
