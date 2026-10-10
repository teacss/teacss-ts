---
status: accepted
priority: P1
---

# Official 密集表格与表单：行随密度、浮层有层级、横排录入、表头排序

## Status

- As of：2026-10-09，已实现（含深色模式阴影），未发布；2026-10-10 版本定为 0.8.0。[规格](../specs/official-dense-table-form.md)完成，
  偏差记录在规格 §9。
- Works now：原型已验证单元格读密度变量后 `table compact` 的文字行为 25px（24 加 1px 线），
  `field-group--inline` 的标签右缘与控件左缘逐行对齐，`table-sort--ascending@aria-[sort=ascending]`
  正确旋转。阴影实测见下。
- Next：用户定版本后与 v07、v08 一起发布；teasim 会话迁移消费端。
- Known limits：深色模式的浮层层级靠 `--shadow-ambient` 的浅色发光，不是传统阴影；深色面板仍比页面暗，
  层叠方向是 v05 用色规格的事。

## Problem

Official 的骨架已经是密集企业软件的骨架（32px 控件、32px 行、4px 圆角、14/20 文字、等宽数字），
但针对不动产资产管理这类 ERP 与数据分析界面，评审找到四处差距：

1. **表格行不跟密度。** v08 的 `compact` 让容器内控件变 24px，但 `table` 的单元格内距写死
   `p-y:1.5`，行仍是 32px。Carbon 有 24px 的 xs 行，Blueprint 有 condensed 表；资产清单、
   租约台账这类上千行的表少了三分之一的行。
2. **浮层没有层级。** `modal` 用 `surface-card`（有边框无阴影），`dropdown-panel`、`popover-content`、
   `tooltip-content` 直接写 `rd:4x border-width:1`，现成的 `surface-popup`（`shadow:4x`）与
   `surface-overlay`（`shadow:5x`）几乎没人用。同一个"浮起来的面"三种写法，筛选面板浮在表格上时
   与页面在同一平面。
3. **没有横排表单。** `field` 只有纵向，`field-group` 是等距网格。ERP 录入页是"标签左、控件右"的
   对齐网格，SAP Fiori 的 form、Blueprint 的 `FormGroup inline` 都是这个形态。
4. **表头没有排序位。** 表格没有排序指示的结构件，可编辑单元格也没有记录在案的聚焦写法。

## Proposed direction

**1. 行高读密度变量（2026-10-09 已撤回，见规格 §9：行保持 32px，`compact` 只管控件）。** 单元格块向内距改读 `--teacss-official-row-p-block`，默认 6px；`compact` 把它设为
2px。`table compact` 的文字行 24 加 1px 线；放 24px 控件的单元格写 `p-y:0`，与 v06 在 32px 行里写
`p-y:1` 同一套路。表头同行高。

**2. 浮层统一用 surface。** `modal`、`sheet` 组合 `surface-overlay`（保留各自圆角）；`dropdown-panel`、
`popover-content` 组合 `surface-popup`；`tooltip-content` 保留 4px 圆角，加 `shadow:4x`。边框全部保留，
forced-colors 下仍有边。这是视觉决定，不是等价重构。

**3. 深色模式先量，再决定。** 实测（Chromium，panel 下方 6px 处与干净页面的亮度对比）：

| 变体 | 浅色 | 深色 |
| --- | --- | --- |
| `shadow:4x`（surface-popup） | 1.073 | 1.020 |
| `shadow:5x`（surface-overlay） | 1.280 | 1.028 |
| `shadow:6x` | 1.415 | 1.028 |
| `shadow:4x` 黑 60% | 2.980 | 1.087 |
| `shadow:4x` 白 10% | 1.000 | 1.209 |

深色模式下任何黑色阴影都在 1.09 以下，肉眼不可见；只有浅色发光才可见。而且现在深色模式里面板
（`neutral-100`，L 0.178）比页面（`neutral-150`，L 0.213）更暗，面板是"沉下去"的。
阴影 token 是纯字面值，`modes.ts` 改不了它们。所以第 2 条在深色模式下只有边框起作用；
要让深色也有层级，需要 Standard 的阴影走 preflight 变量并按模式覆盖（`drop-shadow` 已是这个做法），
这是一个可选项，见 Open questions。

**4. 横排表单是一个修饰符。** `field-group--inline`：两列网格，标签列按内容宽、右对齐、`min-h:8`
对齐 32px 控件；`field` 变 `d:contents`，标签进第一列，控件、提示、错误进第二列，`field-legend` 跨两列。
满足修饰符准入（子部件选择器、3 条以上耦合几何）。

**5. 排序位是部件加外观。** `table-sort` 是表头部件：留出行尾 28px、放一个 `chevron-down` 几何、
默认 40% 不透明；`table-sort--ascending` 与 `table-sort--descending` 是外观（旋转加不透明度 100），
使用方按 v08 规则挂 `@aria-[sort=ascending]`。选中行按 v05 用颜色（`primary-200`），Official 不加结构件；
可编辑单元格用现成的 `look-ring-inset@focus-within`，只写进文档。

## Scope

包含：

- `table` 单元格内距读 `--teacss-official-row-p-block`；`compact` 新增该变量。
- `modal`、`sheet`、`dropdown-panel`、`popover-content`、`tooltip-content` 的 surface 组合。
- `field-group--inline`。
- `table-sort`、`table-sort--ascending`、`table-sort--descending`。
- 守门：夹具清单；浏览器矩阵加表格行高与阴影边缘对比两轮；修饰符与外观纪律测试覆盖新名字。
- Storybook、README、Skill、升级指南；density 页的表格改为 `compact`。

不包含：

- 选中行的结构件（颜色即信号）、可编辑单元格的新名字（用 `look-ring-inset@focus-within`）。
- 列宽、列拖动、虚拟滚动、树形表：JavaScript 行为。
- 深色模式阴影 token（Open questions）；深色模式面板比页面暗的层叠方向（v05 用色规格的事）。
- 消费端迁移。

## Rationale

- 行高走变量而不是 `table--compact`：v08 已定"密度是上下文"，一个 `compact` 同时压控件与行，
  否则又回到每个组件一个修饰符。
- 浮层用 surface 而不是各写阴影：surface 四件本来就是为此定义的（commons 规格 §2.1），只是组件没用。
- 不在 Official 里解决深色阴影：Official 不写颜色，阴影颜色是 Standard token；先量清楚再定，
  避免给 Official 加一套只在深色下生效的例外。
- 排序位用 `chevron-down` 几何：v04 已把 chevron 居中修正过，复用它而不是再画一个箭头。

## Open questions

- 已决定并实现：深色模式阴影走 `--shadow-ambient`（规格 §9 记录了与原建议的差异）；`compact` 表头与行同高。
