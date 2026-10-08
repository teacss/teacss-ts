---
status: draft
priority: P1
---

# 企业数据工具配色：Blueprint 式的灰框架、意图色与数据色

## Status

- As of：2026-10-08，TeaCSS 0.7.1，提案草稿，未实施。
- Works now：七个角色、12 级 Radix 色板、`<role>-<step>/alpha` 写法、Official 无色结构、
  "primary 只做标记"的用色纪律（0.7.1 文档与审计）。
- Next：用户确认方向与开放问题后写实施规格。
- Known limits：没有数据可视化色板；没有面向高密度工具的表面层级与选中态约定。

## Problem

主要业务是不动产资产管理的企业软件和数据处理：表格、筛选、KPI、图表并排出现的
高信息密度桌面界面。这类界面的要求和营销页、文档页不同：

- 灰色框架要能承载大量同时可见的面板，而不靠颜色区分区域；
- 颜色必须只表达含义（可操作、选中、成功、警告、错误、信息），用户一眼能读；
- 需要一套和界面色板分开的数据可视化色板（分类、顺序、发散）；
- 深色模式要适合长时间使用，不能是纯黑加高饱和。

现状：TeaCSS 的 Radix 色板和七个角色能表达这些，但没有告诉使用者在高密度工具里
该怎么用；选择不同主色时，选中态、链接、焦点和图表色都没有统一约定；没有数据色板。

## 参考：Blueprint 的做法

[Blueprint](https://blueprintjs.com/docs/#core/colors) 是为 Palantir 的数据密集型桌面工具
设计的，其颜色系统可归纳为四条：

| Blueprint | 内容 | 换算到 TeaCSS |
| --- | --- | --- |
| 灰阶是界面框架 | 17 级冷灰（色相约 255°，色度 0.003–0.031）承担容器、标题、分区；浅色页面底 `LIGHT_GRAY5`（L 0.98）上放白色面板，深色页面底 `DARK_GRAY1`（L 0.25）上放更深的 `BLACK` 和更浅的 `DARK_GRAY2` | 页面底 = `neutral-150`，面板 = `neutral-100`；深色页面底 = `neutral-200`，面板 = `neutral-100/150`。`slate` 是现成的冷灰 |
| 四种意图色，仅此而已 | blue = primary、green = success、orange = warning、red = danger；每色 5 级，第 3 级是意图本色（L 约 0.56、色度约 0.16），配白字；1–2 更深做文字，4–5 更浅给深色模式 | 意图本色 ≈ TeaCSS 第 900 级（blue-900 = L 0.558），正是 Official 已用 120 次的实色级；4 ≈ 800，5 ≈ 700 |
| 扩展色只给数据 | 10 个扩展色系只用于可视化，不进入界面；分类方案取各扩展色第 3 级，顺序方案用 2–3 个锚点插值，发散方案 5 个锚点共用中点，3–20 步生成 | TeaCSS 无对应物，需新增 |
| 别名层表达用法 | 文字三级（主文 `DARK_GRAY1` L 0.25、次要 `GRAY1` L 0.52、禁用 60% 透明）、分割线用黑色 10–15% 透明、链接 `BLUE2`/`BLUE5`、焦点环 `BLUE2` 75% 透明、图标默认次要色、选中时意图色 | 主文 = `neutral-950`（L 0.24）、次要 = `neutral-900`（L 0.50）、禁用 = `neutral-900/60`、分割线 = `neutral-950/12`、焦点 = `focused-900` |

结论：Blueprint 的价值不在它的 5 级色值，而在别名层的用法约定。TeaCSS 的 12 级色板是它的超集，
第 900 级与意图本色对齐，`<role>-<step>/alpha` 能表达它所有的透明度别名。
因此不建议换掉 Radix 色板，而是在角色和用法层补齐 Blueprint 的约定，并新增数据色板。

## Proposed direction

**1. 企业数据配置档（配置，不改色板）**

给高密度工具一组推荐的根配置，记录在文档和 Skill 里，Storybook 提供切换预览：

```css
@presets "standard,official";
@primary "blue";          /* 可操作与选中的信号色 */
@neutral "slate";         /* 冷灰框架，与信号色同调 */
@focused "blue";          /* 焦点环不再是灰色 */
@success "jade"; @warning "amber"; @failure "red"; @general "blue";
```

`ink` 仍是库的默认主色，用于营销页、文档和编辑风格的产品。品牌青柠（`lime`）不进入
企业界面的框架，只在 logo、空状态插画和营销区域出现；要在界面里用它时作为
`$custom` 变量或 `general` 之外的显式色名，不占用角色。

**2. 表面层级：页面底比面板深一级**

高密度工具靠层级而不是边框区分区域。约定浅色：页面 `neutral-150`、面板 `neutral-100`、
悬浮层 `neutral-100` + 阴影；深色：页面 `neutral-200`、面板 `neutral-150`、
更低一层 `neutral-100`。对应 Blueprint 的 app / secondary / elevated 三层。
`surface-card/panel/popup/overlay` 保持无色，在 Storybook 和 Skill 中演示这组组合。

**3. 分割线和禁用态用透明度，不用固定灰阶**

分割线统一写 `border-color:neutral-950/12`（强分割 `/20`），禁用文字 `neutral-900/60`，
遮罩沿用 `neutral-950/32`。角色跟随模式翻转，同一写法在深色模式自动变成浅色细线，
在斑马行、嵌套面板、固定表头上都能正确叠加。这是 Blueprint 透明分割线别名的
TeaCSS 写法，不需要新语法。

**4. 高密度工具的用色表**

| 用途 | 写法 | 说明 |
| --- | --- | --- |
| 主文字 / 次要 / 禁用 | `neutral-950` / `neutral-900` / `neutral-900/60` | 与 Blueprint 三级一致 |
| 链接 | `primary-900`，`decoration-line:underline@hover` | 深色模式自动取 dark 900 |
| 主按钮 / 悬停 | `bg-color:primary-900 text-color:primary-100` / `primary-850` | 已是 Official 惯例 |
| 选中行、选中单元格 | `bg-color:primary-900/10`，当前行 `/16` | 唯一允许的主色淡底，用透明度而非 150/200 级 |
| 表头、工具栏 | `neutral-150`，底边 `neutral-950/12` | |
| 焦点 | `outline-color:focused-900` | 配置档里即蓝色 |
| 状态 | `success/warning/failure/general-900` 文字或 `-900` 实色 + `-100` 字 | 状态色同样只做标记 |
| 图标 | 默认 `neutral-900`，悬停 `neutral-950`，选中 `primary-900` | Blueprint 图标别名 |

这张表延续 0.7.1 的"primary 只做标记"纪律；新增的只有选中态的透明淡底，
并把它限定为 `primary-900/alpha`，使 `audit` 规则无需放开 150–400 级。

**5. 数据可视化色板（新增）**

在 Standard 主题新增 `chart` 变量组，独立于界面角色：

- 分类（qualitative）：10 个色相，取现有色系的第 900 级，顺序参照 Blueprint 的
  cerulean / forest / gold / vermilion / violet / turquoise / rose / lime / sepia / indigo，
  映射为 `sky / green / gold / tomato / plum / teal / crimson / lime / brown / indigo`；
  深色模式取各自 dark 900。
- 顺序（sequential）：单色相由 `<family>-200 → <family>-950` 两端生成；
  多色相提供 Blueprint 的 10 组锚点中与本库色系对应的 4 组。
- 发散（diverging）：提供 blue–teal–amber–tomato 与 green–lime–teal–blue 两组，
  中点为 `neutral-150`。
- 生成：构建期按 OKLab 插值生成 3–9 步的 `--chart-<scheme>-<n>` 变量；
  对应 utility 形如 `fill:$chart-seq-blue-3`。不提供运行时生成器。

图表色不受"primary 只做标记"约束，也不进入角色；它们在界面色板之外，
正如 Blueprint 把扩展色排除在 UI 之外。

**6. 深色模式**

不改 Radix 深色值。靠第 2 条的层级约定得到 Blueprint 式的柔和深色：页面底
`neutral-200`（L 0.25，与 `DARK_GRAY1` 相同）而不是最深的 100。
链接与状态文字用各色系 dark 900（Radix 为深色文字设计的级），实色仍用 900 + `-100` 字。

## Scope

包含：

- 文档：README、Standard/Official README、Skill 的"企业数据配置档"与用色表；
  v0 契约记录新增的 chart 变量与层级约定。
- Storybook：concepts 下新增 "profiles" 页，并排展示编辑风格（ink + gray）与
  企业数据（blue + slate）两种根配置下的同一组面板、表格、表单；
  palette 页新增 chart 色板分区。
- Standard：`chart` 变量组及其生成脚本、词汇、补全和 `check:generated` 覆盖；
  `fill/stroke/bg-color/text-color` 接受 `$chart-*` 变量（现有变量语法已支持）。
- 守门：Official 审计放行 `primary-900/<alpha>`，继续拒绝 150–700 和 950。
- 版本：新增变量与词汇是向后兼容的功能，目标 0.8.0；文档与配置档部分可随 0.7.x 先发。

不包含：

- 改动 32 个 Radix 色系或 `ink` 的数值；新增灰阶或替换为 5 级模型。
- 新增角色（如 `accent`、`selected`）或改变七个角色的默认色板。
- 控件密度与尺寸（`--scaling`、30px 控件高度）属于布局提案，另行处理。
- 运行时的图表配色生成器、图表组件本身。

## Rationale

- TeaCSS 的第 900 级与 Blueprint 意图本色在亮度与色度上一致，Official 已经按
  "900 实色 + 100 文字"实现，因此不需要换色板，只需把 Blueprint 的别名层约定写成
  TeaCSS 的角色、步级和透明度写法。
- 保留 Radix 12 级意味着一次改动不会影响已发布的 0.7.1 使用者；配置档是根级 CSS 列表，
  产品只改 `index.css` 即可切换。
- 透明度分割线在 TeaCSS 里已有语法，且随模式翻转，比固定灰阶更适合嵌套面板和表格。
- 分类色板沿用 Blueprint 的 10 色相顺序，因为它为色盲用户做过区分度校验；
  映射到现有色系避免再引入一组新色值。
- 备选方案"直接采用 Blueprint 5 级色值"被排除：它会和 32 个现有色系并存成两套模型，
  且 5 级不足以表达 Radix 的底色、悬停、边框细分。

## Open questions

1. 企业配置档的信号色用 `blue`（Blueprint 与金融软件惯例）还是偏青的 `sky/cyan/indigo`？
   四者的 900 配白字都过 AA（4.7–6.0:1），但 `sky/cyan` 的 850 悬停级是亮色
   （白字 1.5–3.0:1），按钮悬停时要换成深字；`blue`、`indigo` 的 850 仍配白字。倾向 `blue`。
2. 品牌青柠是否完全不进入企业界面？可选折中：只用于主导航的当前项标记或 KPI 高亮。
3. 深色页面底取 `neutral-200`（Blueprint 式柔和）还是 `neutral-100`（Radix 式更深）？
   倾向 200，面板 150。
4. chart 变量先只做分类色（最常用）还是三类一起做？分开可让分类色随 0.7.x 先发。
5. 选中行淡底的透明度：`/10` 与 `/16` 是否够区分“选中”与“当前焦点行”？需要在表格
   Storybook 里实测三引擎的渲染。
