---
status: done
---

# TeaCSS 0.6.1 — Official 命名与公共组合

目标版本：**0.6.1**。状态：**已实现并随 0.6.x 发布**。
本文是 [0.6.1 提案](../proposals/v0.6.1-standard-logical-axes.md) 的实施契约；
当前行为仍见 [v0 契约](../proposals/v00-teacss.md)。目标名称暂不可作为已发布能力使用。

## 1. 归属、命名与选择门槛

### 1.1 归属与准入

这些名称都是 Official 注册的裸 shortcut，由 Standard 叶子规则生成 CSS。
Standard 继续只提供普通 `property:value` 规则，不拥有这些 shortcut。
应用须显式启用 Official 及所需 Standard；Official 不隐式加载 Standard。

公共组合须满足以下条件：

- 展开后至少有两个对该用途有意义的声明，组合表达明确、可复用的用途。
  声明数量只是必要条件，不是增加名称的充分理由。
- 区分两种依据：已有片段的提取须有真实跨组件重复，并验证完整叶子等价；
  明确用途的新增或语义调整须写明使用前提、目标行为与验收，不伪称已有等价重复。
- 布局、媒体和内容适应片段不捆绑外观、gap、固定尺寸、组件状态、DOM 或 JavaScript 行为；
  `surface-*` 专职提供第 2.1 节明确批准的圆角、边框宽度及阴影默认值。
- 不为了命名对称新增缺少用途的变体，也不把一个现有 utility 换成裸别名。
- display、wrap、alignment、gap 等独立参数优先组合 Standard，不穷举参数组合名称；
  第 2.1 节保留两个已有跨组件用途的完整 inline 组合，其叶子与原行为保持一致。
- 布局、媒体和内容组合中的 `0` 最小尺寸、`100%` 填充及 `auto` 是明确约定的结构约束，
  不另加固定像素、主题档位、断点或组件尺寸；surface 沿用现有 Standard 外观尺度。

**Official 可以定义稳定、明确的默认行为；Standard 用于覆盖这些默认值及表达独立参数。**
这不是要求 shortcut 没有默认值，而是不把某个组件常用的完整组合强加给通用片段。
每项默认值须列入精确展开与验收；增加默认声明属于行为变更，不能混入纯改名。
具体组件反复使用的 wrap、between 等组合可以留在其 recipe 的 `defaults` 中，
不因此增加公共参数别名或改变所有 `stack-row` 的默认行为。

上述公共片段限制不扩大成整个 Official 的新禁令；既有组件的几何、圆角、边框、
尺寸和排版默认值继续按原契约保留。每项公共组合须记录使用前提、实际展开、
不作承诺的行为；名字不能替代这些边界。

### 1.2 名称结构

统一结构关系，不强求所有英文名称使用同一词性。公共组合采用家族优先；
组件继续区分主体、部件和依赖型变体：

| 类型 | 命名 | 契约 |
| --- | --- | --- |
| 公共组合 | `family-descriptor`，如 `fill-flex`、`media-cover`、`reset-button` | 不依赖同元素额外基础类；可以有布局、包含块或 DOM 前提 |
| 组件主体 | `component`，如 `card`、`modal` | 提供组件基础结构 |
| 组件部件 | `component-part`，如 `card-body`、`modal-footer` | 描述组件中的职责；明确记录所属关系与选择器范围 |
| 依赖型变体 | `base--variant`，如 `card--side`、`input-shell--grid` | 必须与对应 base 在同一元素上使用 |

`-` 连接名称中的词，不自动代表部件；`--` 表示依赖基础类的变体。
`prose-hans`、`prose-hant` 是独立排版组合，不要求再加 `prose`。
不为公共组合增加无实际职责的 `fill`、`media` 基础类；
已有 `prose`、`skeleton` 等独立根名不为凑双词而改名。

部件归属来自明确的目录和行为契约，不能仅根据连字符拆词推断。
命名 guardrails 按已登记类型、家族和成员验证；沿用现有测试设施，
不新增公共 metadata API、运行时命名解析器或自动生成的家族变体。

### 1.3 家族职责与用词

| 家族 | 后缀含义 | 本次约定 |
| --- | --- | --- |
| `stack-*` | Flex 排列方向及限定的外部显示方式 | `stack-row`、`stack-row-inline`、`stack-column` |
| `center-*` | 居中的布局机制及限定的外部显示方式 | `center-flex`、`center-flex-inline`、`center-grid` |
| `fill-*` | 占据可用空间的机制 | `fill-flex`、`fill-absolute`、`fill-fixed` |
| `media-*` | 完整媒体呈现模式 | `media-cover`、`media-contain`、`media-fluid`；不是 object-fit 值的通用映射 |
| `scroll-*` | 滚动约束对应的轴 | `scroll-x/y` 为物理轴，`scroll-inline/block` 为文字流轴 |
| `reset-*` | 被重置的元素类别 | 复用现有成员，不合并不同重置行为 |
| `text-*` | 已定义的排版角色或文本处理 | 复用现有角色，单行截断使用 `text-truncate` |
| `content-*` | 内容容器的适应行为 | `content-wrap` 控制收缩与长词换行，`content-inline-bounds` 限定 inline 尺寸范围 |
| `surface-*` | 有限的表面外观默认值 | `surface-card`、`surface-panel`、`surface-popup`、`surface-overlay`；不额外选择角色配色或布局 |

先确定家族职责与后缀含义，再登记有限成员；不能为新增名称反复改变家族定义。
完整媒体模式和两个已有 inline 组合可以分别列名，其他 display、换行、分布参数继续使用 Standard。
不新增组合爆炸式名称，也不把已有组件或公共片段全部迁移到新的词根。
上述两个名称末尾的 `-inline` 只限定外部 inline-level display，不表示逻辑 inline 轴；
`scroll-inline` 仍表示文字流轴。两个 inline 布局名称均是独立完整组合，不依赖同元素上的基础类。
不注册 wrap、between、inline column 或 inline grid 等其他公共组合。

`body/content` 按结构职责区分，`action/actions` 按单项与集合区分，不机械互换。
物理方向使用对应物理词，逻辑方向使用 `inline-start/block-end` 等完整词；
方向名称必须与实际实现一致，不能仅改名称而改变坐标体系。
`plain-list` 与 `reset-list` 的声明不同，不因名称接近就合并。
本次只改第 2.2 节列出的名称，其余组件名保持不变。

## 2. 目标清单及精确展开

### 2.1 公共组合

本次公共组合清单共 22 项：layout 13 项、media 3 项、content 2 项、surface 4 项。
另外迁移第 2.3 节的一个既有文本 shortcut 和一个 Stat 部件；
这些数量不是整个 Official catalogue 的总数。

| 分组 | Shortcut | 精确展开 |
| --- | --- | --- |
| layout | `stack-row` | `d:flex flex-direction:row align-items:center` |
| layout | `stack-row-inline` | `d:inline-flex flex-direction:row align-items:center` |
| layout | `stack-column` | `d:flex flex-direction:column` |
| layout | `center-flex` | `d:flex align-items:center justify-content:center` |
| layout | `center-flex-inline` | `d:inline-flex align-items:center justify-content:center` |
| layout | `center-grid` | `d:grid place-items:center` |
| layout | `fill-flex` | `flex:1 min-inline-size:0 min-block-size:0` |
| layout | `fill-absolute` | `pos:absolute i:0` |
| layout | `fill-fixed` | `pos:fixed i:0` |
| layout | `scroll-x` | `min-w:0 overflow-x:auto overscroll-behavior-x:contain` |
| layout | `scroll-y` | `min-h:0 overflow-y:auto overscroll-behavior-y:contain` |
| layout | `scroll-inline` | `min-inline-size:0 overflow-inline:auto overscroll-behavior-inline:contain` |
| layout | `scroll-block` | `min-block-size:0 overflow-block:auto overscroll-behavior-block:contain` |
| media | `media-cover` | `d:block size:100% object-fit:cover` |
| media | `media-contain` | `d:block size:100% object-fit:contain` |
| media | `media-fluid` | `d:block inline-size:100% block-size:auto` |
| content | `content-wrap` | `min-inline-size:0 overflow-wrap:anywhere` |
| content | `content-inline-bounds` | `min-inline-size:0 max-inline-size:100%` |
| surface | `surface-card` | `rd:4x border-width:1`（0.7.2 起，见 [Dense layout profile](dense-layout-profile.md)） |
| surface | `surface-panel` | `rd:4x border-width:1`（0.7.2 起，见 [Dense layout profile](dense-layout-profile.md)） |
| surface | `surface-popup` | `rd:4x border-width:1 shadow:4x` |
| surface | `surface-overlay` | `border-width:1 shadow:5x` |

表中列出完整叶子集合，token 数不等于生成的 CSS 声明数，也不保证书写顺序等于最终 CSS 顺序；
不额外增加表外叶子；沿用各 Standard 规则的完整输出，不新增另一套数值、主题、条件或解析规则。
两个 inline 组合必须各自直接包含唯一的 `d:inline-flex` 叶子。
不得注册为包含基础 `stack-row` 或 `center-flex` 再追加 `d:inline-flex` 的嵌套组合：
Core 按 Standard 规则顺序排列 shortcut 声明，该写法会输出
`display:inline-flex;display:flex`，在关闭 layers 的普通场景也会恢复为 block-level flex。
可在模块内部复用不含 display 的私有叶子数组；不注册内部 shortcut、不新增导出，
不改变 Core 排序或增加 Official 专属展开机制。
`media-cover/contain` 依赖 [Standard 尺寸组合](standard-sizing.md) 中的 `size:100%`。
其实际 CSS 必须同时包含 `inline-size:100%` 与 `block-size:100%`；
仅把外层 shortcut 标为 `matched`，而遗漏未实现的尺寸叶子，不构成完成。

`scroll-x/y` 当前分别使用 `min-inline-size:0`、`min-block-size:0`。
本次将其改为 `min-w:0`、`min-h:0`，使最小尺寸与溢出、滚动链约束使用同一物理轴。
这是明确的行为修正，尤其影响竖排布局；其余叶子不变，不能当作等价重构略过验收。

### 2.2 集中迁移映射

| 旧名或先前拟议名 | 0.6.1 写法 | 处理类型 |
| --- | --- | --- |
| `hstack` | `stack-row` | 已实现名称改名；原展开保持 |
| `vstack` | `stack-column` | 已实现名称改名；原展开保持 |
| `centered` | `center-flex` | 已实现名称改名；原展开保持 |
| `inline-hstack` | `stack-row-inline` | 纯改名；保留完整 inline 展开 |
| `inline-centered` | `center-flex-inline` | 纯改名；保留完整 inline 展开 |
| `hstack-wrap` | `stack-row flex-wrap:wrap` | 撤销待实现名，不新增换行别名 |
| `hstack-between` | `stack-row justify-content:space-between` | 撤销待实现名，不新增分布别名 |
| `grid-centered` | `center-grid` | 原拟新增能力采用统一家族名 |
| `truncate` | `text-truncate` | 既有文本 shortcut 只改名 |
| `stat-desc` | `stat-description` | 既有组件部件只改名 |

旧名及撤销名均不注册，不留别名、弃用窗口、预处理归一化或兼容 wrapper。
Classes 仍可保留未知 keyword，这不是 CSS 支持；不增加未知 class 的通用拒绝机制。
旧拼法仅保留在本节集中映射和精简负向测试中，不留在有效示例、现行实现或生成词条里。

纯改名保留原对齐：`stack-row` 继续包含 `align-items:center`，
`stack-column` 不新增对齐声明。两者不因统一名字而改变默认布局。
两个 inline 名只替换名称，保留原条件链和 `!`，不拆为基础名加 display utility。
所有直接、条件及嵌套调用的最终输出都须通过第 4 节的等价和覆盖验收。

```html
<div class="stack-row-inline">Inline row</div>
<div class="center-flex-inline">Inline centering</div>
<div class="stack-row flex-wrap:wrap justify-content:space-between gap:3">Wrapping row</div>
```

### 2.3 文本与部件改名

`text-truncate` 精确保留 `overflow:hidden text-overflow:ellipsis white-space:nowrap`，
继续负责单行省略号，不改为多行截断，不增加最小尺寸或字体设置。
`stat-description` 保留当前部件通过 `stat-title` 展开的样式及结构职责，
不能因名称含 description 就改套 `text-description`。

更新相关注册、嵌套 shortcut、实际 owner selector、Storybook、测试、引用与消费端类名。
不更改 DOM 结构、语义、组件导出或用户内容；不按普通英文全文替换。

## 3. 使用边界

### 3.1 布局与滚动

布局跟随文字流时默认使用逻辑属性；固定几何方向使用物理属性。
`stack-row/column` 使用 Flex 的 `row/column`，主轴随容器的书写模式映射，
不保证屏幕上水平或垂直。`stack-row-inline` 仍使用 `row`；其 `-inline`
以及 `center-flex-inline` 的 `-inline` 只表示外部显示类型，不改变内部轴或对齐。

`stack-row` 的默认展开固定为 `d:flex flex-direction:row align-items:center`。
不默认加入 `flex-wrap:wrap` 或 `justify-content:space-between`，也不额外输出
`nowrap`、`start` 等重置声明；未声明的属性继续由原生默认值和实际级联决定。
换行与剩余空间分布是两个独立选择，分别通过 `flex-wrap:` 和 `justify-content:` 指定。
已有组合示例是显式用法，不是将这些参数提升为 `stack-row` 默认值的依据。

`center-flex` 只居中已有空间内的 flex 项，`center-grid` 只居中各网格区域内的项目。
两者不创造父级尺寸，不设置 gap，也不隐含单列网格或覆盖式叠放；不作为布局同义词互换。
`stack-row flex-wrap:wrap` 保留基础对齐，不额外设置 `align-content`；
两端分布由 `justify-content:space-between` 指定，仍取决于项目数量和可用空间。

`fill-flex` 用于 flex item，自身不设 display，也不替代父级的 flex 容器设置。
它沿父级主轴分配剩余空间，并允许逻辑两轴收缩；不承诺脱离 flex 布局时填满盒子，
也不保证交叉轴拉伸，不强制 overflow 或 `100%` 尺寸。
`fill-absolute/fixed` 只设置定位与 inset，不建立父级包含块，不清除 margin，
也不设置 width、height、z-index 或 object-fit。
固定定位仍受实际固定定位包含块约束；变换等可能使它不以 viewport 为包含块。
不能承诺任意 replaced element 都仅凭四边 inset 填满包含块。

滚动片段不设置容器尺寸、不强制隐藏另一轴、不创建滚动内容。
使用方负责可滚动的尺寸约束；浏览器按原生 overflow 双轴计算规则处理另一轴。
例如另一轴的 `visible` 可能计算为 `auto`，不能承诺只在命名轴滚动。
`contain` 不自动隐藏滚动条，也不提供全局滚动锁定。
逻辑滚动片段使用原生逻辑属性，不改写成物理属性或增加兼容回退。

### 3.2 媒体与内容

媒体片段施加在 `img`、`video` 等媒体元素自身。
`picture` 是包装元素；使用 `picture` 时应把片段加在其中的 `img` 上。
`object-fit` 控制内容在媒体盒中的呈现，不决定盒子本身的大小。
`cover/contain` 的百分比尺寸需要包含块提供可解析的对应轴尺寸；
不附加 aspect-ratio、裁剪、圆角或 object-position。
`media-fluid` 只约束 inline 尺寸，block 轴保持 `auto` 以利用媒体固有比例；
可能放大小图，不是仅限制最大尺寸。最终比例与布局仍受媒体固有尺寸、书写模式
及使用方 min/max 约束。该模式不声明 object-fit，不能把 `media-*` 当成其值别名。

`content-wrap` 不设置 `white-space`、`word-break`、`hyphens` 或截断行为。
它不会取消使用方的 `nowrap`，也不能保证所有文本都换行。
单行省略号使用 `text-truncate`；多行截断继续由现有专用规则、组件或使用方处理。

`content-inline-bounds` 将逻辑 inline 最小尺寸设为 `0`、最大尺寸设为 `100%`。
百分比按原生 CSS 规则依赖对应包含块尺寸与实际布局上下文解析，
不等于设置 `inline-size:100%`，也不强制填满父级。
它不设置 display、overflow、white-space、block-size 或 flex-grow。
盒子实际占用的空间仍受 box-sizing、padding、border、margin 和其他约束影响，不能保证零溢出。
它与 `content-wrap` 职责独立，可以同时使用；共享的 `min-inline-size:0`
不构成 Classes 冲突，也不把换行或最大尺寸添加到另一项的默认展开中。

### 3.3 表面外观

四项 surface 均是可独立使用的完整叶子组合，不要求同元素上的 `surface` 基础类，
也不互相嵌套；可在模块内部复用私有数组，不注册内部名或增加公共导出。
`surface-card/panel` 不声明 `shadow:none`；`surface-overlay` 不声明任何圆角，
不补 `rd:6x` 或 `rd:none`，继续使用组件或消费方的圆角。
名称不附带 position、z-index、overflow、padding、display、尺寸或交互状态。
边框仅设置宽度，不增加 border-style；其可见性沿用 preflight 和应用 CSS 的既有约束。

Surface 不设置背景色、文字色、border-color 或 shadow-color。
`shadow:4x/5x` 继续使用 Standard 既有阴影尺度、组合槽位、默认颜色 fallback 及变量注册，
不新增 surface 专属主题 token、颜色别名或另一套阴影实现。
`rd:*` 引用现有 `--radius-*` 变量，关闭 preflight 时由应用提供；
`border-width:1` 的 solid 样式由 Standard reset 或应用 baseline 提供。
`shadow:*` 将主题阴影层写入元素的 `--T-shadow`，保留非继承 `@property` 注册及
组合 `box-shadow`，关闭 preflight 也会输出，不依赖根 `--shadow-4x/5x`。
该组合继续保留 inset-shadow 与 shadow-outline 槽位，不替换为孤立的字面 `box-shadow`。
消费方通过原有角色颜色及普通 utility 选择配色或调整单项默认值，例如：

```html
<section class="surface-card stack-column p:4 bg-color:neutral-100 text-color:neutral-950 border-color:neutral-500">...</section>
<div class="surface-overlay rd:6x p:4">...</div>
```

切换表面模式时先选择对应名称，不叠加后期待 Classes 清理另一模式。
`surface-popup surface-card` 会同时保留；后者不清除前者的阴影，
圆角冲突仍由实际 CSS 排序和级联决定，不取决于 class 文本顺序。
单独调整圆角、边框或阴影时使用 `rd:`、`border-width:`、`shadow:`，
并按第 4.3 节的重要性与 layers 矩阵验证覆盖。

## 4. Classes、条件与 CSS 级联

### 4.1 本规格 commons 保持独立身份

**Classes 不导入 Official、不读取其 shortcut 清单、不展开其叶子声明，
也不依据家族名、部件名或 `--` 变体关系推断冲突。**
该边界同时适用于本规格 22 项 commons 的运行时及合并策略构建/生成路径。
这 22 项不通过间接依赖、生成描述符或硬编码名称表注册互斥关系。调整名称或默认值，
不要求 Classes 同步维护其冲突表。既有 Standard/Icons 合并策略及本次明确批准的
Standard 变更继续保留；这不是将 `cn` 改成只拼接字符串。

Classes 将本规格中的裸名称按通用 opaque keyword 身份处理，不需要先知道它是否由
Official、应用 shortcut 或普通 CSS 注册。相同 keyword 在相同有序条件下按既有
重要性/顺序规则去重；不同完整名称保持独立，即使它们同属一个家族或最终样式重叠。
尺寸组合的累计覆盖不会穿透 shortcut。以下均为直接断言，不是 Official 专属注册：

0.6.3 的十八个编号排版名称是单独批准的固定互斥组，见
[编号排版规格](official-typography-scales.md#classes-grouping)；该例外不扩展到本节列出的名称。

| `cn` 输入 | 必须保留的结果 |
| --- | --- |
| `stack-row stack-row` | `stack-row` |
| `stack-row@md stack-row@md` | `stack-row@md` |
| `stack-row stack-row@md` | `stack-row stack-row@md` |
| `stack-row! stack-row` | `stack-row!` |
| `stack-row stack-column` | `stack-row stack-column` |
| `stack-row stack-row-inline` | `stack-row stack-row-inline` |
| `center-flex center-flex-inline` | `center-flex center-flex-inline` |
| `stack-row flex-direction:column` | `stack-row flex-direction:column` |
| `media-cover media-contain` | `media-cover media-contain` |
| `media-cover object-fit:contain` | `media-cover object-fit:contain` |
| `media-cover inline-size:8 block-size:10` | `media-cover inline-size:8 block-size:10` |
| `fill-absolute fill-fixed` | `fill-absolute fill-fixed` |
| `stack-row-inline d:flex` | `stack-row-inline d:flex` |
| `d:flex stack-row-inline` | `d:flex stack-row-inline` |
| `center-flex-inline d:grid` | `center-flex-inline d:grid` |
| `content-inline-bounds content-wrap` | `content-inline-bounds content-wrap` |
| `content-inline-bounds min-inline-size:4` | `content-inline-bounds min-inline-size:4` |
| `content-inline-bounds max-inline-size:none` | `content-inline-bounds max-inline-size:none` |
| `surface-popup surface-card` | `surface-popup surface-card` |
| `surface-card rd:4x` | `surface-card rd:4x` |
| `surface-overlay shadow:none` | `surface-overlay shadow:none` |

上述结果在未加载 Official 时也须成立。CSS 生成器仍按应用启用的 preset 正常解析、
展开 Official shortcuts；“不展开”只约束 Classes 的合并职责，不删除生成器能力。

### 4.2 模式选择与单属性覆盖

切换完整模式时，由调用方选择对应 shortcut，不叠加两个名称再期待 `cn` 删除旧模式：

```ts
cn(vertical ? "stack-column" : "stack-row", className);
```

同时检查 recipe 的 defaults、variants、compoundVariants、extend 和 caller 中没有
残留不需要的另一完整模式。只调整一个属性时使用显式 Standard utility，
例如 `stack-row flex-direction:column` 或 `media-cover object-fit:contain`。
Classes 保留 shortcut 与 utility；最终效果由 CSS 级联决定，不能声称 Classes 已经
修改了 shortcut 的展开。显式条件可以控制不同模式的生效范围，但不建立家族合并关系。

### 4.3 条件与 CSS 覆盖验收

`cn` 保留两者不代表类名文本顺序决定 CSS 胜者。
普通 utility 覆盖同属性 shortcut 叶子的结果必须通过实际生成 CSS 和浏览器验证，
不能仅断言合并后的字符串，也不能给任意应用自定义层顺序作保证。

沿用默认 shortcut/utility 输出顺序及层归属，分别覆盖双方重要性的四种组合：
普通/普通、important/普通、普通/important、important/important。
同时开启、关闭原生 CSS layers；原生层在 important 声明之间反转层优先级，
不得声称“utility 总能覆盖 shortcut”，尤其不得据普通层顺序推导双方 important 的结果。

以同条件、同特异性、默认输出顺序的 `media-cover` 与 `object-fit:contain` 为例：

| Shortcut / utility 重要性 | layers 关闭时的 `object-fit` | layers 开启时的 `object-fit` |
| --- | --- | --- |
| 普通 / 普通 | `contain` | `contain` |
| important / 普通 | `cover` | `cover` |
| 普通 / important | `contain` | `contain` |
| important / important | `contain` | `cover` |

上表在两种 class 输入顺序下分别验证。另以 `stack-row-inline` 与 `d:flex`
覆盖相同矩阵：普通/普通为 `flex`；important/普通为 `inline-flex`；
普通/important 为 `flex`；双方 important 时，layers 关闭为 `flex`、
开启为 `inline-flex`。`center-flex-inline` 的显式 display 覆盖也回归相同边界。
两个 inline shortcut 单独使用及经嵌套展开时，各自只贡献一个 `display:inline-flex`；
这项计数只针对模式自身，按实际条件与 selector 分别断言。
消费组件原有 `d:grid`、`d:none`/hidden 条件等显式覆盖仍保留，不能当作重复叶子删除。

原本 defaults 的 `object-fit:contain` 可被后续显式 `object-fit:cover` 合并替换；
把后者提取成 `media-cover` 后两者都会保留，普通 utility 仍覆盖该 shortcut。
提取须保持 defaults、variants、compoundVariants、extend 与 caller `className`
的预期双向覆盖，不能把 utility 的后写覆盖规则移用于裸 shortcut。

支持既有后缀条件与重要性，例如 `stack-row@md`、`media-cover!@hover`。
外层条件和重要性必须沿现有 Core 路径传播到全部嵌套叶子；
例如 `stack-row-inline!@md` 的所有叶子均保留同一条件与重要性。
组件内部带 owner selector 的复用继续在原 owner 范围内展开，
不能把后代条件移到组件根节点，或让嵌套组件的同名部分泄漏样式。

## 5. 文件归属与提取依据

- [layout.ts](../../packages-presets/preset-official/src/commons/layout.ts) 使用第 2.1 节的 13 项；
  删除第 2.2 节对应旧注册，两个 inline 成员以新名称直接展开，不增加 wrap、between 成员。
- 新建 `packages-presets/preset-official/src/commons/media.ts`，放置 3 项媒体片段。
- 新建 `packages-presets/preset-official/src/commons/content.ts`，放置 `content-wrap`
  与 `content-inline-bounds`；内容容器的尺寸适应和换行约束单独归类。
- 新建 `packages-presets/preset-official/src/commons/surface.ts`，平铺登记 4 项 surface。
- [typography.ts](../../packages-presets/preset-official/src/commons/typography.ts) 只迁移既有
  单行截断名，保持其声明与其他排版角色不变。
- Stat 源文件及其 [Storybook](../../stories/official/components/stat.stories.tsx) 同步部件名；
  其他已存在组件只更新受影响引用，不扩大改名范围。
- [commons/index.ts](../../packages-presets/preset-official/src/commons/index.ts) 注册媒体、内容与表面分类；
  沿用现有聚合导出，不新增独立公共模块路径或改变 preset 默认值。

以下为 **2026-09-28 审查快照**，按第 2.2 节映射后的目标名称列示，
不表示新名称已经存在。只读审查时 Astrosim 的 HEAD 和工作区曾发生变化，
各轮计数不能统一绑定为某个最终提交的实施数据；实施前须重新扫描受影响调用点。
本仓源码中的候选如下，完整 inline 组合的直接引用分别为 11 处与 15 处：

| 目标用途 | 现有组件依据 |
| --- | --- |
| `stack-row-inline` | [navbar-start/center/end](../../packages-presets/preset-official/src/components/navbar.ts)、tab-list、kbd-group、avatar-group、join-text 等 |
| `center-flex-inline` | [control-base/choice-marker](../../packages-presets/preset-official/src/commons/control.ts)、badge、avatar、step-marker、calendar-day 等 |
| `stack-row flex-wrap:wrap`（保留显式参数） | [card-footer](../../packages-presets/preset-official/src/components/card.ts)、[list-row](../../packages-presets/preset-official/src/components/list.ts)、breadcrumb-list、mockup-code-header/actions、pagination-list |
| `stack-row justify-content:space-between`（保留显式参数） | [calendar-header](../../packages-presets/preset-official/src/components/calendar.ts)、[meter-header](../../packages-presets/preset-official/src/components/meter.ts)、mockup-code-header |
| `content-wrap` | [tree-label](../../packages-presets/preset-official/src/components/tree.ts)、list-content、[step-content](../../packages-presets/preset-official/src/components/steps.ts)、hero-content、mockup-code-title、field-row |
| `center-grid` | [dropzone](../../packages-presets/preset-official/src/components/file-input.ts)、[hero](../../packages-presets/preset-official/src/components/hero.ts) |
| 填充与媒体 | card-overlay、[avatar-fallback/image](../../packages-presets/preset-official/src/components/avatar.ts)、dropzone-input、card-media 等的共同声明 |

Astrosim 审查了 astra/aster 的 113 个 `.recipe.ts`。
结构共现统计覆盖 1,627 个字符串或模板静态片段，仅统计无条件完整 token，
不展开插值；inline 名称计数另检查直接静态引用，多数位于 defaults 或共享常量。
两个 inline 组合共出现于 20 个片段、16 个文件；下表计数不是安全替换次数，
也不包含通过公共 shortcut 间接复用的全部组件。路径相对 Astrosim 根目录。

| 目标用途 | 审查命中片段 / 文件 | 代表证据 |
| --- | --- | --- |
| `stack-row-inline` | 8 / 7 | `packages/astra/src/avatar/index.recipe.ts:10`、`packages/astra/src/label/index.recipe.ts:6`、`packages/astra/src/switch/index.recipe.ts:6` |
| `center-flex-inline` | 12 / 10 | `packages/astra/src/heading-anchors/index.recipe.ts:6`、`packages/aster/src/steps-01/index.recipe.ts:9` |
| `content-wrap` | 58 / 46 | `packages/astra/src/accordion/index.recipe.ts:6`、`toc/index.recipe.ts:6`、`label/index.recipe.ts:6`（后两项同属 `packages/astra/src/`） |
| `stack-row flex-wrap:wrap` | 27 / 13 | `packages/astra/src/page-actions/index.recipe.ts:6`、`packages/astra/src/navigation-menu/index.recipe.ts:7`、`packages/aster/src/http-exchange-01/index.recipe.ts:27` |
| `stack-row justify-content:space-between` | 22 / 16 | `packages/astra/src/accordion/index.recipe.ts:8`、`packages/astra/src/mobile-menu/index.recipe.ts:5`、`packages/aster/src/footer-01/index.recipe.ts:13` |
| `center-grid` | 7 / 3 | `packages/astra/src/canvas/index.recipe.ts:8`、`packages/aster/src/not-found-01/index.recipe.ts:7` |
| `media-fluid` | 2 / 2 | `packages/astra/src/image/index.recipe.ts:5`、`packages/aster/src/not-found-03/index.recipe.ts:7`，当前为 `d:block w:100% h:auto`，须审查物理到逻辑的变化 |

补充的 `content-inline-bounds` 证据来自同日 Astrosim `0654cc73` 快照：
`min-inline-size:0` 与 `max-inline-size:100%` 的无条件完整 token 共现于
32 个静态片段、21 个文件。代表位置为 `packages/astra/src/label/index.recipe.ts:6`、
`packages/astra/src/button-group/index.recipe.ts:8`、
`packages/astra/src/navigation-menu/index.recipe.ts:7` 与 `packages/astra/src/meter/index.recipe.ts:8`。
该统计不展开插值，不代替迁移清单；提取时保留原 fragments、条件和实际覆盖行为。

Surface 审查沿用 Astrosim `0654cc73` 快照。四个现有主题 wrapper 均定义于
`packages/astra/src/index.css`，对应关系与引用证据如下；数量不代表安全替换次数：

| 保留的应用 wrapper | 可提取的 Official 组合 | 审查引用证据 |
| --- | --- | --- |
| `card-surface` | `surface-card` | 7 个片段 / 7 个文件 |
| `block-surface` | `surface-panel` | 6 个片段 / 5 个文件 |
| `popup-surface` | `surface-popup` | 6 个 recipe 直接引用，另有 2 个菜单的间接调用 |
| `modal-surface` | `surface-overlay` | 1 处直接引用，另有 4 处间接调用 |

保留这些应用名称及各自的 `border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950`，
只用对应 surface 替换已匹配的外观叶子。这些 wrapper 属于应用主题，
不属于第 2.2 节禁止保留的旧 Official 别名。示例目标写法：

```css
@shortcut popup-surface "surface-popup border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
```

Official 中已有 `rd:6x border-width:1` 的 card、calendar、stat-group、timeline-box、modal，
以及已有 `rd:5x border-width:1` 的 alert、dropzone、toolbar、mockup-code，
可以逐点验证后等价提取为 card/panel 两项，保留所有其他组件声明。
popup/overlay 两项不能自动套给原本没有对应阴影的 Official 组件；
只有消费方已有完整匹配的阴影组合才属于等价提取，新增阴影须单独作出视觉决定。
尤其不能以 `surface-overlay` 为由统一 modal、sheet 或其他组件的圆角。

这些是候选调用点，不代表可以直接整体替换。
逐点比较原叶子、selector、声明顺序、特异性、重要性与条件，再只提取等价部分。
Astrosim recipe 中的直接 utility 换成 Official shortcut 会改变其输出层归属，
相同叶子集合也不保证覆盖优先级相同。检查 caller `className`、条件、`!` 和
主题 recipe 覆盖；超出本规格预期或无法保持所需覆盖行为的调用点使用直接 utility，
但不能继续依赖本次已移除的 Official 名称。
仍属组件自身的状态、尺寸、布局、DOM、可访问性与导出继续保留。
Astrosim 的 recipe 导出及调用接口不得因提取公共片段而删除。
保留 recipe 原始 fragments、条件与最终一次合并路径；不能先用 `cn` 压平片段，
也不能把替换某项 utility 的 variant 改成叠加一个期待互斥的裸 shortcut。
例如媒体适配 variant 使用显式 `object-fit:` 覆盖基础片段，不能依靠
`media-cover media-contain` 的文本顺序切换。现有 `hidden` 条件及消费端隐藏保护保留。

下列跨层调用须单独验收，不能以一份 recipe 的 class 快照代替：

- Astrosim `packages/astra/src/index.css` 的 `themed-control` 经 `control-base`
  间接使用 inline 居中；按目标名迁移后沿整条链验证，而不只查显式 inline 引用。
- `packages/aster/src/steps-01/index.recipe.ts` 的 marker 在居中 shortcut 外追加
  `d:grid`；保留原对齐叶子和覆盖，不能机械改成 `center-grid`。
  Avatar 的 `d:inline-flex@>*` 作用于子元素，不因根节点采用 inline 组合而删除。
  heading-anchors 的运行时 recipe、CSS safelist 与相关断言同步改名。
- `packages/aster/src/cta-02/Cta02.astro:41` 与 `packages/aster/src/team-01/Team01.astro:71`
  把 `classes.image()` 传给 Astra Image，其默认值为 `d:block w:100% h:auto`。
  原 caller 的 `w:100% h:100% object-fit:cover` 可在最终合并中替换 `h:auto`；
  仅将 caller 改成 `media-cover` 会保留该 utility，使横排下 `h:auto` 覆盖
  shortcut 的 `block-size:100%`。双方改用 `media-fluid` 与 `media-cover` 也不会互删。
  保留 caller 显式叶子，或由单一所有者在加入默认模式前选择完整模式；
  沿 Aster → Astra Image → 最终 DOM 验证合并与 computed 尺寸。
- Button 的 `textSize` 仅用于 small/medium/large，不能提升为影响 icon 尺寸的 defaults。
  Video 的 `h:auto` 仅属于 video 格式；同一 recipe 也服务 iframe，不能统一替换媒体模式。
  Carousel 滚动与 toggle-group 的条件片段不能借复用新增 contain、最小尺寸或提升条件作用域。

`fill-flex` 会为仅有 `flex:1 min-inline-size:0` 的调用点增加 `min-block-size:0`；
媒体片段也可能把原物理宽高改为逻辑尺寸，或额外增加 `display:block`。
这类差异必须作为行为调整逐点记录预期并验证，不能以“去重”为由机械迁移。
不满足完整组合的调用点保留原 utility；不得为提高复用率修改公共片段含义。

## 6. 验收

- 对第 2.1 节 22 项逐一断言真实生成的完整叶子 CSS；检查两项 scroll 修正及 `size:100%` 两轴。
  验证只启用 Standard 不注册这些裸名称，缺少依赖时不能静默宣称结构完整。
- `stack-row` 的直接输出只包含已约定的三项声明，不包含 flex-wrap、justify-content 或 gap。
  分别验证显式添加 wrap、between、两者及条件版本的行为；组件 recipe 的默认组合不泄漏到公共片段。
- 对第 2.2 节旧名及撤销名写不注册、不补全、不由 Official 生成 CSS 的负向测试；
  更新两个仓库的 token、嵌套引用、实际 selector、生成数据、故事和文档，不增加别名。
  不以 `cn` 保留未知裸名或 unmatched 未报错作为兼容或迁移完成的证据。
- 纯改名保持展开、对齐与所属关系；文本截断保留三项原声明，Stat 描述部件保留原样式。
  两个 inline 模式自身在直接、嵌套、条件及 important 展开中只贡献一个 `display:inline-flex`，
  覆盖原生 layers 开关；所有原 inline 组件迁移前后输出须等价，不暗改默认对齐。
- 覆盖直接使用、条件、important、嵌套 shortcut、分组及 `@apply`；
  回归 selector ownership，检查原组件与嵌套组件的实际行为。
- 对本规格 Classes 表格及 recipe 路径写直接断言：相同 keyword 按既有条件/重要性规则去重，
  本规格 22 项的不同名称和 shortcut/utility 均不因 Official 语义互删；shortcut 叶子不参与尺寸累计覆盖。
  验证未加载 Official 时结果相同，模式选择不残留旧模式；不改变 Standard/Icons 的已定合并职责。
- 检查 Classes 运行时依赖、合并策略生成输入和产物，不包含 Official 包、shortcut 清单或
  叶子展开，也不注册本规格 22 项的家族冲突表；编号排版组遵循第 4.1 节所列独立规格。
  使用本规格示例名称的通用 keyword 测试不属于产品合并注册。
  Core/生成器按启用的 Official 正常展开 CSS 的能力须继续保留。
- 用 generated CSS 与 computed styles 验证 utility 覆盖：原生 layers 开关、
  双方重要性四种组合、优化前后，以及 preflight 的 `true`、`"on-demand"`、`false`。
  保留有意的显式 display 覆盖，检查第 5 节的嵌套及 Aster → Astra Image 集成调用。
- 浏览器覆盖 LTR、RTL、`vertical-rl`、`vertical-lr` 及嵌套书写模式；
  检查 stack 主轴、物理/逻辑滚动、长内容收缩、固定定位包含块与媒体尺寸。
- `content-inline-bounds` 验证两项精确声明、与 `content-wrap` 组合，以及单独显式
  min/max utility 的覆盖；包含条件、important 与既定 layers 矩阵。
  在 LTR、RTL 和竖排下检查父级尺寸明确/未定、content-box/border-box 及 padding/border，
  核对实际百分比和尺寸结果，不将最大尺寸约束误判为填满或无溢出保证。
- Surface 逐项核对完整叶子及 `shadow:` 生成的阴影组合变量、颜色 fallback 和注册依赖，
  覆盖 preflight 三种模式、主题值及消费方颜色覆盖，不新增颜色选择或 surface 主题变量。
  检查 card/panel 未清除阴影、overlay 未改组件圆角，并验证显式圆角、边框、阴影 utility
  在条件、important、layers 矩阵和生产优化下的覆盖结果。
  比较四个 Astrosim 主题 wrapper 在直接与嵌套调用中的实际 CSS；提取前后配色、
  默认外观和覆盖行为等价，保留 hidden 条件及既有嵌套深度限制，不给原无阴影组件增加阴影。
- 对每个替换点保留原组件回归；单独记录行为差异、预期结果及验证证据，保留 recipe
  原始 fragments 到最终一次合并，验证 defaults、variants、compoundVariants、extend
  与 caller 的双向覆盖，以及 hidden 条件在三种 preflight 模式下的边界。
  不能以横排截图或 `matched` 集合代替竖排与实际 CSS 验证。
- 命名 guardrails 区分公共组合、主体、部件、依赖型变体，记录家族职责、成员及实际前提。
  独立组合不要求额外基础类；变体保留 base 依赖；单连字符不一律被判为部件。
  不注册本次撤销的参数变体，也不新增组合爆炸式名称。
- 复用现有 [guardrails](../../packages-presets/preset-official/tests/guardrails.test.ts)
  与生成 CSS、组件及浏览器测试。`canonicalCommonsUses` 必须匹配完整叶子、条件和
  selector；仅有 `d:flex align-items:center` 时不能建议含 `flex-direction:row` 的完整组合。
  同步物理 scroll 元组，允许保留不等价的显式写法；不通过扩大识别机制强迫复用。
  保持 `MAX_NESTING = 4`，给消费方再包一层应用 shortcut 留出原有空间。
- 实现时同步 Official README、Storybook、补全/索引、受影响组件和自包含 Skills，
  更新已实现契约；两个仓库的调用点与各自要求的验证均完成后才能声明迁移完成。

TeaCSS 的实现和验收已完成，见[实施记录](../knowledge/v0.6.2-implementation.md)。
本次未修改 Astrosim，不声明跨仓迁移完成；未修改包版本或发布包。

语义依据：[Flex 方向](https://www.w3.org/TR/css-flexbox-1/#flex-direction-property)、
[Overflow 双轴计算](https://www.w3.org/TR/css-overflow-3/#overflow-properties)、
[object-fit](https://www.w3.org/TR/css-images-3/#the-object-fit)、[CSS 层顺序](https://www.w3.org/TR/css-cascade-5/#layer-order)。

## 0.6.3 扩展

0.6.1 的 22 个 commons 保持原契约。0.6.3 另增加 accessibility 中的
`focus-shadow` / `focus-shadow-flat` 和 overlay 中的 `overlay-content`；
编号 typography 的十八项仍由单独规格维护。精确声明和验收分别见
[焦点规格](v01.1-shadow-focus.md)、[内容规格](v01.2-overlay-content.md)及
[集成规格](v01.3-cross-framework-integration.md)。这些结构类供各框架独立
recipe 消费；TeaCSS 不提供共用 recipe。
