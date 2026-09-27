# TeaCSS 0.6.1 — Official 公共结构片段

目标版本：**0.6.1**。状态：**待实现**。
本文是 [0.6.1 提案](../proposals/v0.6.1-standard-logical-axes.md) 的实施契约；
当前行为仍见 [v0 契约](../proposals/v00-teacss.md)。表中的新增名称暂不可作为已发布能力使用。

## 1. 归属与选择门槛

这些名称都是 Official 注册的裸 shortcut，由 Standard 叶子规则生成 CSS。
Standard 继续只提供普通 `property:value` 规则，不拥有这些 shortcut。
应用须显式启用 Official 及所需 Standard；Official 不隐式加载 Standard。

公共片段须满足以下条件：

- 展开后至少有两个对该用途有意义的声明，组合表达明确、可复用的结构意图。
- 在真实组件中有跨组件重复依据；从重复声明中提取稳定的共同部分。
- 不捆绑配色、gap、固定尺寸、组件状态、DOM 或 JavaScript 行为。
- 不为了命名对称新增缺少用途的变体，也不把一个现有 utility 换成裸别名。
- `0` 最小尺寸、`100%` 填充及 `auto` 属于本规格明确约定的结构约束，
  不引入固定像素、主题档位、断点或组件尺寸。

本次范围固定为下列 19 项，其中 7 项已存在；其他公共片段另行评估。

## 2. 名称及精确展开

### 2.1 现有名称

| Shortcut | 0.6.1 叶子 token | 变化 |
| --- | --- | --- |
| `hstack` | `d:flex flex-direction:row align-items:center` | 保持 |
| `inline-hstack` | `d:inline-flex flex-direction:row align-items:center` | 保持 |
| `vstack` | `d:flex flex-direction:column` | 保持 |
| `centered` | `d:flex align-items:center justify-content:center` | 保持 |
| `inline-centered` | `d:inline-flex align-items:center justify-content:center` | 保持 |
| `scroll-x` | `min-w:0 overflow-x:auto overscroll-behavior-x:contain` | 最小尺寸改为物理宽 |
| `scroll-y` | `min-h:0 overflow-y:auto overscroll-behavior-y:contain` | 最小尺寸改为物理高 |

`scroll-x/y` 当前分别使用 `min-inline-size:0`、`min-block-size:0`。
本次将其改为 `min-w:0`、`min-h:0`，使最小尺寸与溢出、滚动链约束使用同一物理轴。
这是明确的行为修正，尤其影响竖排布局；其余叶子不变，不能当作等价重构略过验收。

### 2.2 新增名称

| Shortcut | 精确展开 | 作用 |
| --- | --- | --- |
| `fill-flex` | `flex:1 min-inline-size:0 min-block-size:0` | 可增长且两轴可收缩的 flex item |
| `fill-absolute` | `pos:absolute i:0` | 绝对定位并将四条物理 inset 设为零 |
| `fill-fixed` | `pos:fixed i:0` | 固定定位并将四条物理 inset 设为零 |
| `hstack-wrap` | `hstack flex-wrap:wrap` | 可换行的 hstack |
| `hstack-between` | `hstack justify-content:space-between` | 两端分布的 hstack |
| `grid-centered` | `d:grid place-items:center` | 使用 Grid 在单元格内居中 |
| `scroll-inline` | `min-inline-size:0 overflow-inline:auto overscroll-behavior-inline:contain` | 沿文字流 inline 轴滚动 |
| `scroll-block` | `min-block-size:0 overflow-block:auto overscroll-behavior-block:contain` | 沿文字流 block 轴滚动 |
| `media-cover` | `d:block size:100% object-fit:cover` | 媒体盒占满两轴，内容按比例覆盖 |
| `media-contain` | `d:block size:100% object-fit:contain` | 媒体盒占满两轴，内容按比例完整呈现 |
| `media-fluid` | `d:block inline-size:100% block-size:auto` | 流式媒体沿 inline 轴伸展、另一轴自动 |
| `content-wrap` | `min-inline-size:0 overflow-wrap:anywhere` | 内容区域允许收缩并处理长词溢出 |

表中的空格表示 shortcut 的有序叶子列表；两个 `hstack-*` 复用现有嵌套 shortcut。
不附加表外声明，不新增另一套数值、主题、条件或解析规则。
`media-cover/contain` 依赖 [Standard 尺寸组合](standard-sizing.md) 中的 `size:100%`。
其实际 CSS 必须同时包含 `inline-size:100%` 与 `block-size:100%`；
仅把外层 shortcut 标为 `matched`，而遗漏未实现的尺寸叶子，不构成完成。

## 3. 使用边界

### 3.1 布局与滚动

布局跟随文字流时默认使用逻辑属性；固定几何方向使用物理属性。
`hstack/vstack` 继续使用 Flex 的 `row/column`，主轴随容器的书写模式映射，
并不保证屏幕上水平或垂直。名称不改，文档须说明这项既有语义。
`inline-hstack` 的 `inline` 指外部 `inline-flex` 显示方式，
不表示它拥有另一种主轴；`inline-centered` 同理。

`centered` 只居中已有空间内的 flex 项，`grid-centered` 只居中网格项目。
两者不创造父级尺寸，不设置 gap，也不隐含单列网格或覆盖式叠放。
`hstack-wrap` 保留 `hstack` 的 `align-items:center`，不设置 `align-content`。
`hstack-between` 不预设 gap 或换行行为；空间分布仍取决于项目数量和可用空间。

`fill-flex` 用于 flex item，自身不设 display，也不替代父级的 flex 容器设置。
它沿父级主轴分配剩余空间，并允许逻辑两轴收缩；不承诺脱离 flex 布局时填满盒子。
`fill-absolute/fixed` 只设置定位与 inset，不建立父级包含块，不清除 margin，
也不设置 width、height、z-index 或 object-fit。
固定定位仍受实际固定定位包含块约束；变换等可能使它不以 viewport 为包含块。
不能承诺任意 replaced element 都仅凭四边 inset 填满包含块。

滚动片段不设置容器尺寸、不强制隐藏另一轴、不创建滚动内容。
使用方负责可滚动的尺寸约束；浏览器按原生 overflow 双轴计算规则处理另一轴。
例如另一轴的 `visible` 可能计算为 `auto`，不能承诺只在命名轴滚动。
`contain` 不自动隐藏滚动条，也不提供全局滚动锁定。
逻辑滚动片段使用原生逻辑属性，不改写成物理属性或增加兼容回退。

### 3.2 媒体与文本

媒体片段施加在 `img`、`video` 等媒体元素自身。
`picture` 是包装元素；使用 `picture` 时应把片段加在其中的 `img` 上。
`object-fit` 控制内容在媒体盒中的呈现，不决定盒子本身的大小。
`cover/contain` 的百分比尺寸需要包含块提供可解析的对应轴尺寸；
不附加 aspect-ratio、裁剪、圆角或 object-position。
`media-fluid` 只约束 inline 尺寸，block 轴保持 `auto` 以利用媒体固有比例；
可能放大小图，不是仅限制最大尺寸。最终比例与布局仍受媒体固有尺寸、书写模式
及使用方 min/max 约束。

`content-wrap` 不设置 `white-space`、`word-break`、`hyphens` 或截断行为。
它不会取消使用方的 `nowrap`，也不能保证所有文本都换行。
多行截断或省略号继续由现有专用规则、组件或使用方处理。

## 4. Classes、条件与 CSS 级联

Classes 将裸 shortcut 视为 opaque keyword，不展开其叶子分析冲突。
不同 shortcut 不因 CSS 效果重叠而互相删除，不继承 `size:` 的累计覆盖策略：

| `cn` 输入 | 必须保留的结果 |
| --- | --- |
| `media-cover media-contain` | `media-cover media-contain` |
| `media-cover object-fit:contain` | `media-cover object-fit:contain` |
| `media-cover inline-size:8 block-size:10` | `media-cover inline-size:8 block-size:10` |
| `fill-absolute fill-fixed` | `fill-absolute fill-fixed` |
| `hstack-wrap flex-wrap:nowrap` | `hstack-wrap flex-wrap:nowrap` |
| `flex-wrap:nowrap hstack-wrap` | `flex-wrap:nowrap hstack-wrap` |

`cn` 保留两者不代表类名文本顺序决定 CSS 胜者。
普通 utility 覆盖同属性 shortcut 叶子的结果必须通过实际生成 CSS 和浏览器验证，
不能仅断言合并后的字符串，也不能给任意应用自定义层顺序作保证。

沿用默认 shortcut/utility 输出顺序及层归属，分别覆盖双方重要性的四种组合：
普通/普通、important/普通、普通/important、important/important。
同时开启、关闭原生 CSS layers；原生层在 important 声明之间反转层优先级，
不得声称“utility 总能覆盖 shortcut”，尤其不得据普通层顺序推导双方 important 的结果。

以同条件、同特异性、默认输出顺序的 `hstack-wrap` 与 `flex-wrap:nowrap` 为例：

| Shortcut / utility 重要性 | layers 关闭时的 `flex-wrap` | layers 开启时的 `flex-wrap` |
| --- | --- | --- |
| 普通 / 普通 | `nowrap` | `nowrap` |
| important / 普通 | `wrap` | `wrap` |
| 普通 / important | `nowrap` | `nowrap` |
| important / important | `nowrap` | `wrap` |

上表在两种 class 输入顺序下分别验证。原本 defaults 的 `flex-wrap:nowrap`
可被后续 `flex-wrap:wrap` 合并替换；把后者提取成 `hstack-wrap` 后两者都会保留，
普通 utility 仍覆盖该 shortcut。提取须保持 defaults、variants、compoundVariants、
extend 与 caller `className` 的预期双向覆盖；不能把 utility 的后写覆盖规则移用于裸 shortcut。

支持既有后缀条件与重要性，例如 `hstack-wrap@md`、`media-cover!@hover`。
外层条件和重要性必须沿现有 Core 路径传播到全部嵌套叶子。
组件内部带 owner selector 的复用继续在原 owner 范围内展开，
不能把后代条件移到组件根节点，或让嵌套组件的同名部分泄漏样式。

## 5. 文件归属与提取依据

- [layout.ts](../../packages-presets/preset-official/src/commons/layout.ts) 保留现有 7 项，
  增加 3 项 fill、两个 `hstack-*`、`grid-centered` 与两项逻辑 scroll，共 15 项。
- 新建 `packages-presets/preset-official/src/commons/media.ts`，放置 3 项媒体片段。
- [typography.ts](../../packages-presets/preset-official/src/commons/typography.ts) 增加 `content-wrap`。
- [commons/index.ts](../../packages-presets/preset-official/src/commons/index.ts) 注册媒体分类；
  沿用现有聚合导出，不新增独立公共模块路径或改变 preset 默认值。

当前本仓可核对的提取依据：

| 片段 | 现有组件依据 |
| --- | --- |
| `hstack-wrap` | [card-footer](../../packages-presets/preset-official/src/components/card.ts)、[list-row](../../packages-presets/preset-official/src/components/list.ts)、breadcrumb-list、mockup-code-header/actions、pagination-list |
| `hstack-between` | [calendar-header](../../packages-presets/preset-official/src/components/calendar.ts)、[meter-header](../../packages-presets/preset-official/src/components/meter.ts)、mockup-code-header |
| `content-wrap` | [tree-label](../../packages-presets/preset-official/src/components/tree.ts)、list-content、[step-content](../../packages-presets/preset-official/src/components/steps.ts)、hero-content、mockup-code-title、field-row |
| `grid-centered` | [dropzone](../../packages-presets/preset-official/src/components/file-input.ts)、[hero](../../packages-presets/preset-official/src/components/hero.ts) |
| 填充与媒体 | card-overlay、[avatar-fallback/image](../../packages-presets/preset-official/src/components/avatar.ts)、dropzone-input、card-media 等的共同声明 |

上述本仓证据基于 `940419d0`。Astrosim 证据基于
`c7b0d4a5c91d862180509f595c39bfba23deb953`：检查 astra/aster 的 113 个 `.recipe.ts`，
共 1,627 个字符串或模板静态片段，仅统计无条件完整 token 共现，不展开插值。
下表路径均相对 Astrosim 根目录；命中数用于证明重复，不能视为安全替换次数。

| 片段 | 命中片段 / 文件 | 代表证据 |
| --- | --- | --- |
| `content-wrap` | 58 / 46 | `packages/astra/src/accordion/index.recipe.ts:6`、`toc/index.recipe.ts:6`、`label/index.recipe.ts:6`（后两项同属 `packages/astra/src/`） |
| `hstack-wrap` | 27 / 13 | `packages/astra/src/page-actions/index.recipe.ts:6`、`packages/astra/src/navigation-menu/index.recipe.ts:7`、`packages/aster/src/http-exchange-01/index.recipe.ts:27` |
| `hstack-between` | 22 / 16 | `packages/astra/src/accordion/index.recipe.ts:8`、`packages/astra/src/mobile-menu/index.recipe.ts:5`、`packages/aster/src/footer-01/index.recipe.ts:13` |
| `grid-centered` | 7 / 3 | `packages/astra/src/canvas/index.recipe.ts:8`、`packages/aster/src/not-found-01/index.recipe.ts:7` |
| `media-fluid` | 2 / 2 | `packages/astra/src/image/index.recipe.ts:5`、`packages/aster/src/not-found-03/index.recipe.ts:7`，当前为 `d:block w:100% h:auto`，须审查物理到逻辑的变化 |

这些是候选调用点，不代表可以直接整体替换。
逐点比较原叶子、selector、声明顺序、特异性、重要性与条件，再只提取等价部分。
Astrosim recipe 中的直接 utility 换成 Official shortcut 会改变其输出层归属，
相同叶子集合也不保证覆盖优先级相同。检查 caller `className`、条件、`!` 和
主题 recipe 覆盖；超出本规格预期或无法保持所需覆盖行为的调用点保留直接 utility。
仍属组件自身的状态、尺寸、布局、DOM、可访问性与导出继续保留。
Astrosim 的 recipe 导出及调用接口不得因提取公共片段而删除。
保留 recipe 原始 fragments、条件与最终一次合并路径；不能先用 `cn` 压平片段，
也不能把替换某项 utility 的 variant 改成叠加一个期待互斥的裸 shortcut。
例如媒体适配 variant 使用显式 `object-fit:` 覆盖基础片段，不能依靠
`media-cover media-contain` 的文本顺序切换。现有 `hidden` 条件及消费端隐藏保护保留。

`fill-flex` 会为仅有 `flex:1 min-inline-size:0` 的调用点增加 `min-block-size:0`；
媒体片段也可能把原物理宽高改为逻辑尺寸，或额外增加 `display:block`。
这类差异必须作为行为调整逐点记录预期并验证，不能以“去重”为由机械迁移。
不满足完整组合的调用点保留原 utility；不得为提高复用率修改公共片段含义。

## 6. 验收

- 对 19 项逐一断言真实生成的完整叶子 CSS；检查两项 scroll 修正及 `size:100%` 两轴。
  验证只启用 Standard 不注册这些裸名称，缺少依赖时不能静默宣称结构完整。
- 覆盖直接使用、条件、important、嵌套 shortcut、分组及 `@apply`；
  回归 selector ownership，检查原组件与嵌套组件的实际行为。
- 对 Classes 表格及 recipe 路径写直接断言，确认不同裸 keyword 不互删，
  shortcut 叶子不参与 Standard 尺寸组合的累计覆盖。
- 用 generated CSS 与 computed styles 验证 utility 覆盖：原生 layers 开关、
  双方重要性四种组合、优化前后，以及 preflight 的 `true`、`"on-demand"`、`false`。
- 浏览器覆盖 LTR、RTL、`vertical-rl`、`vertical-lr` 及嵌套书写模式；
  检查 stack 主轴、物理/逻辑滚动、长内容收缩、固定定位包含块与媒体尺寸。
- 对每个替换点保留原组件回归；单独记录行为差异、预期结果及验证证据，保留 recipe
  fragments、variant/caller 覆盖与 hidden 条件在三种 preflight 模式下的边界。
  不能以横排截图或 `matched` 集合代替竖排与实际 CSS 验证。
- 实现时同步 Official README、Storybook、受影响组件和自包含 Skills，
  更新已实现契约；两个仓库的调用点与各自要求的验证均完成后才能声明迁移完成。

本规格只定义待实现能力与验收要求，不表示源码、调用点或验证已完成。

语义依据：[Flex 方向](https://www.w3.org/TR/css-flexbox-1/#flex-direction-property)、
[Overflow 双轴计算](https://www.w3.org/TR/css-overflow-3/#overflow-properties)、
[object-fit](https://www.w3.org/TR/css-images-3/#the-object-fit)、[CSS 层顺序](https://www.w3.org/TR/css-cascade-5/#layer-order)。
