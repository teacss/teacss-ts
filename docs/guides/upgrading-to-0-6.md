# 从 TeaCSS 0.5.2 升级到 0.6.9

本指南对照 0.5.2 与 0.6.9 已实现的接口。升级包含不兼容变更，完成后需要重新生成 CSS 和应用产物。
下文保留该版本的接口；下一版本删除 focused 列表与 html 选择，继续升级时见 [0.8 升级指南](upgrading-to-0-8.md)。

先确认所需包的 `0.6.9` 已发布，再执行版本安装。仓库中的版本号不代表 npm 发布状态；发布前验证应使用同一版本构建的本地包。
跨多个版本升级时，从下方对应的小节开始，依次向上完成。

## 从 0.6.8 升级到 0.6.9

将使用中的 TeaCSS 包统一到 `0.6.9` 并重新生成 CSS。本版修正 Official 的三处几何问题，
并新增两组结构名称：

- `chevron-*` 和 `breadcrumb-item` 的旋转标记改为视觉居中，平移量随 `--spacing`
  缩放，RTL 自动镜像。项目里为此做过的本地平移修正需要删除，否则会修正两次。
- `popover-content--*` 改用 `self-` 定位关键字，弹层自身为 RTL 时起止边也正确；
  外边距只保留在放置轴，交叉轴为 0，`*-start`/`*-end` 与锚点边缘齐平。修饰符的
  外边距为 `.popover-content` 优先级，覆盖时使用 `m-*@[.popover-content&]`。
- 新增 `focus-shadow-within`：与 `focus-shadow` 相同的阴影焦点环，由 `:focus-within`
  触发，鼠标点击同样生效。
- 新增 `sheet--top`、`sheet--right`、`sheet--bottom`、`sheet--left`：物理四边抽屉，
  不随书写方向翻转；文本流方向的放置继续使用 `sheet--block-start` 等逻辑名称。

## 从 0.6.7 升级到 0.6.8

将使用中的 TeaCSS 包统一到 `0.6.8` 并重新生成 CSS。Standard 的 `preflight` 默认值从
`true` 改为 `"on-demand"`：reset 不变，主题变量只输出工具类、`@apply` 结果和 reset
实际引用的部分。用到的角色色阶仍包含明暗两套，并为 `@primary` 等声明的每个候选色板
生成对应映射，切换色板不受影响。

升级前检查直接读取主题变量的位置：手写 CSS、内联样式或运行时代码中的
`var(--color-…)`、`var(--spacing-…)` 等，以及只在这些位置使用的 `@custom` 变量。
同一变量没有工具类使用时，升级后不再输出。改用完整的静态工具类，或在 CSS 入口旁放置
本地预设模块恢复全量输出：

```ts
// teacss-standard.ts
import { presetStandard } from "teacss/preset-standard";
export default presetStandard({ preflight: true });
```

```css
@presets "./teacss-standard.ts,official";
```

每个经过 `@apply` 转换的样式表会附带自身用到的变量依赖块。

## 从 0.6.6 升级到 0.6.7

将使用中的 TeaCSS 包统一到 `0.6.7` 并重新生成 CSS。Official 新增 12 项
`bg-pattern-*` 图案，完整清单、颜色输入和尺寸覆盖见
[背景图案](../../skills/teacss/references/presets.md#background-patterns)。
无需基础类或 JavaScript，普通 HTML 启用 `standard,official` 即可使用。

Aster 迁移保留 16 种 Pattern 与 20 种 Gradient；11 项同名图案和 letter-grid
复用 Official。checkerboard-grid、graph-paper、letter-grid 的网格线移到周期中央，
避免初始边线与容器边框重叠。颜色比例、24px letter 尺寸、调用方覆盖及四项本地图案
保留，具体映射见 [Skill 升级说明](../../skills/teacss/references/upgrading.md#background-patterns)。
消费者迁移和真实包验收状态见[实施计划](../plans/official-background-patterns.md)。

## 从 0.6.3 升级到 0.6.7

将使用中的 TeaCSS 包统一到 `0.6.7`，同步替换以下名称，再重新生成 CSS 与应用产物：

| 0.6.3 | 0.6.7 |
| --- | --- |
| `data-css-scheme` | `data-css-appearance` |
| `dataset.cssScheme` | `dataset.cssAppearance` |

迁移覆盖 html 标记、SSR、客户端控制代码、属性读写、CSS 选择器和测试。旧属性没有
内置兼容别名或回退。属性取值、仅在 html 生效的边界及 canonical 属性的优先级保持不变；
`theme.modes`、`defaultMode`、`modeSelectors`、`@dark` / `@light` 和
`@os-dark` / `@os-light` 的行为也不变。CSS 的 `color-scheme` 与 `appearance`
属性无需改名。

默认配色也已改变：`primary` 从 gray 改为新的内置 ink，`neutral` 从 sage 改为 gray。
ink 提供完整 12 阶明暗表：灰阶表面、浅色模式近黑／深色模式近白的 800/850 强强调，
以及 900/950 文本。组件继续消费 primary；现有 200 背景不会因此变成黑底按钮。
角色缺省不需要候选声明；显式选择仍须注册，列表顺序不改变默认值。
若要保留 0.6.3 配色，声明 `@primary "gray"; @neutral "sage";`，再设置
`<html data-css-primary="gray" data-css-neutral="sage">`。已有 gray/sage 选择仍然合法。

已经完成 0.6.3 迁移的项目只需处理本节；以下各节供更早版本升级使用。

## 升级顺序

| 项目用法 | 需要处理 |
| --- | --- |
| 所有项目 | [依赖与入口](#1-依赖与入口)、[CSS 配置](#3-css-配置)、[Utility 语法](#6-utility-语法)、[验收](#8-升级验收) |
| 使用 `cn`、`recipe` 或自定义 merger | [Classes](#2-classes-与-recipe) |
| 使用主题、深浅模式、group 或 peer | [DOM 与全局配色](#4-dom-标记与全局配色)、[配色](#5-配色迁移) |
| 使用 Official 或自定义 Standard 样式 | [组件与生成结果](#7-组件与生成结果) |
| 编写 preset、rule 或适配器 | [扩展作者补充](#扩展作者补充) |

## 1. 依赖与入口

将使用中的 TeaCSS 包统一到 `0.6.9`，保留现有包管理器和锁文件。宿主工具不必一起升级，除非适配器兼容范围要求。Node.js 仍要求 `>=22.12.0`。

| 包 | 放置位置与用途 |
| --- | --- |
| `teacss` | 开发依赖；提供 CLI、Standard 常量、Core 和 preset 子路径。 |
| `@teacss/vite` 等适配器 | 开发依赖；继续安装对应宿主工具。适配器注册方式不变。 |
| `@teacss/classes` | 使用运行时 class 合并或 recipe 时，作为应用依赖单独安装。 |
| `@teacss/cli` | 独立包继续支持。已使用 `teacss` 的项目无需再为命令行单独安装它。 |

以已有 Vite 项目为例，在包发布后执行：

```sh
npm install --save-dev --save-exact teacss@0.6.9 @teacss/vite@0.6.9
npm install --save-exact @teacss/classes@0.6.9
```

项目未使用运行时 Classes 时省略第二条。pnpm、Yarn、Bun 使用对应命令。

应用代码中的导入需要调整：

```ts
// 0.5.2
import { cn, recipe, omitAttributes, type VariantProps } from "teacss";

// 0.6.9
import { cn, recipe, omitAttributes, type VariantProps } from "@teacss/classes";
```

`ClassProp`、`RecipeIntrospection` 同样从 `@teacss/classes` 导入。`teacss` 不再依赖或重新导出 Classes。

CLI 命令仍为 `teacss`，编程接口可从 `teacss/cli` 或 `@teacss/cli` 导入。原有 `teacss/core`、`teacss/preset-standard`、`teacss/preset-official`、`teacss/preset-icons` 保留；构建适配器继续从 `@teacss/<adapter>` 导入。具体接线见[集成指引](../../skills/teacss/references/integrations.md)。

## 2. Classes 与 recipe

### 默认样式改用 `defaults`

单元素与多槽位 recipe 都只重命名**定义顶层**的 `className`，包括继承定义及抽出的配置对象。

```ts
// 0.5.2
const badge = recipe({
  className: "d:inline-flex p:2",
  variants: { active: { true: "font-weight:7x" } },
  compoundVariants: [{ active: true, className: "opacity:80" }],
});

// 0.6.9
const badge = recipe({
  defaults: "d:inline-flex p:2",
  variants: { active: { true: "font-weight:7x" } },
  compoundVariants: [{ active: true, className: "opacity:80" }],
});

badge({ active: true, className: "p:4" });

const button = recipe({
  defaults: { root: "d:inline-flex p:2", icon: "w:4x" },
});
button().root({ className: "p:4" });
```

| 位置 | 0.6.9 写法 |
| --- | --- |
| recipe 顶层默认样式 | `defaults`；旧 `className` 不再接受。 |
| 条件样式、初始条件 | `variants`、`defaultVariants` 不变。 |
| `compoundVariants` 输出 | 保留 `className`，多槽位的 `classKeys` 不变。 |
| 单元素调用 / 多槽位 resolver 覆盖 | 保留 `className`，覆盖样式最后合并。 |
| JSX 与组件 props | 保留 `className`，不要全局替换字段名。 |

继承 recipe 可以省略 `defaults`；显式提供时必须保持父级的单元素或多槽位模式。

### 移除 merger 注入

Classes 固定使用 Standard + Icons 合并规则，以及 Official 十八个编号排版名称的互斥组，不再提供外部 merger 接口。

| 移除的入口 | 迁移方式 |
| --- | --- |
| `createMerger` | 导入固定 `cn`，移除 `conflicts`、`plugins`、`overlap`、缓存选项。 |
| `createReciper({ merge })` | 导入固定 `recipe`。 |
| `@teacss/preset-standard/merge`、`@teacss/preset-icons/merge` | 改用 `@teacss/classes`。 |
| `pluginStandard`、`pluginIcon`、`createStandardMerger`、`StandardMergerOptions` | 删除 preset merger 组合与配置。 |
| `MERGE_OPAQUE`、`MergerProtocolError` 及 merger 协议类型 | 删除协议依赖及对应错误名称、错误码判断。 |

移除的协议类型包括 `ConflictAtoms`、`ConflictMeta`、`MergerOptions`、`MergerPlugin`、`MergerProtocolErrorCode`、`MergerTokenOccurrence`、`MergerTokenView`、`OverlapMode`、`ResolveVerdict`。可调用类型 `Merger`、`Reciper` 和公开 class / recipe 类型仍可使用。

原有通用、仅 Standard、仅 Icons 或自定义 merger 的结果不保证一致。逐项检查业务覆盖关系：固定引擎不知道应用 shortcut 内部结构，也不会推断自定义前缀之间的关系。应用需显式选择自己的互斥样式。

重点检查：

- 所有 `icon:value` 按 `icon` 合并，包含无效名称：`cn("icon:bad icon:other icon:bad")` 得到 `"icon:bad"`。生成器仍校验图标是否存在。
- `text-1x…9x` 和 `heading-1x…9x` 这十八个精确裸名称属于同一互斥组；相同有序条件内，important 优先，否则后项胜出，跨族也覆盖：`cn("text-3x", "heading-5x")` 得到 `"heading-5x"`。recipe 的默认、variant、compound 和调用方覆盖使用相同规则。名称和 Official 归属无需迁移；Classes 的识别不依赖启用 Official，也不生成或校验 CSS。
- 编号排版与原子 `font-size:`、`letter-spacing:`、`line-height:` 在任意顺序下都保留，即使三个原子声明同时存在；覆盖效果仍由 CSS 层、条件和重要性决定。Classes 不展开 shortcut，`text-body` 等语义名称、超出九档的名称及其他裸名称仍保留各自身份。
- 保持条件顺序；只有 `lang-` / `!lang-` 中的完整语言标签忽略 ASCII 大小写，胜出 token 保留原样。不要把整个 class 转成小写。
- 将原始片段交给一次最终 `cn`。嵌套合并可能丢失后续覆盖所需的信息，不能假设 `cn(cn(a, b), c)` 等于 `cn(a, b, c)`。
- 组件库应将 `@teacss/classes` 声明为 peer dependency 并从打包结果中 externalize，确保应用与库使用同一个已加载模块。多份副本拥有不同 recipe 注册表，跨副本 `extend` 会被拒绝；复制 `.config` 不能修复身份问题。

详见 [Classes API](../../packages-engine/classes/README.md)。

## 3. CSS 配置

### 合并 preset 声明

```css
/* 0.5.2 */
@preset "standard";
@preset "official";

/* 0.6.9 */
@presets "standard,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

保留 preset 顺序；多条 `@presets` 按顺序追加。使用一个带引号的逗号列表，去除空项，保留结尾分号，并放在顶层。相对模块路径与 `@source` 均相对于声明所在 CSS 文件。路径含逗号时使用包装模块。

仅 CSS 指令改为复数：CLI `--preset` 和 JavaScript 配置字段 `presets` 不变。Official 在 0.5.2 已是 `official`，无需重新命名。

### 移除整套 theme 切换

删除 `theme.themes`、`@custom theme <name>` 配置及对应主题选择逻辑，按职责迁移：

- 颜色：七个独立角色与 `data-css-<role>`，见下面两节。
- 全局间距、圆角、字体、阴影等标量：放在全局 `@custom` 中。
- 局部尺寸、密度、布局变化：用 recipe 条件或应用 CSS。
- 深浅颜色模式：使用 `@custom dark` 等 mode 配置；mode 不切换间距或圆角。

`data-css-theme` 没有 TeaCSS 行为；若项目试用过开发阶段的该属性，也需迁移。不能简单将整套主题标记改名成 `data-css-primary`。

## 4. DOM 标记与全局配色

### 同步修改标记和控制代码

| 旧写法 | 0.6.9 写法 |
| --- | --- |
| `.dark` / `.light`、`data-css-mode` | html 上的 `data-css-appearance="dark"` / `"light"` |
| `class="group"` / `class="group/card"` | `data-css-group` / `data-css-group="card"` |
| `class="peer"` / `class="peer/field"` | `data-css-peer` / `data-css-peer="field"` |
| `class="theme-ocean"` | 在 CSS 中声明候选，再在 html 选择七个独立角色。 |
| Official filter 的 `data-mode` | `data-filter-mode="single"` / `"multiple"` |
| `theme.rolePalettes` | 移至 CSS 的七种角色列表，例如 `@primary "red,blue";` |

同步 SSR、客户端状态、CSS 选择器、测试与 `dataset` 读写；模式控制使用
`dataset.cssAppearance`。旧属性无兼容回退或自动 alias。显式 `modeSelectors` 配置
仍可用于迁移应用选择器，但只在 html 上判断。

命名 group/peer 仍匹配匿名条件，多个名称用空格分隔。HTML 可写裸属性，JSX 使用
空字符串；`true` 会成为名称，`undefined` 移除标记。Peer 仍读取前面的兄弟元素。

### 删除局部颜色区域

七个角色与模式只在 html 上选择，后代直接继承。移除局部 role、scheme 与 mode
alias 的主题控制；它们不覆盖、不重置全局配色。需要同页独立展示多套配色的预览，
使用独立文档或 iframe。以下假设已声明相应 CSS 候选：

```html
<html data-css-primary="blue" data-css-neutral="slate" data-css-appearance="dark">
  <body><p class="text-color:primary-900">全页 blue / slate / dark</p></body>
</html>
```

角色缺失、空值、未知或未启用时恢复配置默认。根 canonical 模式属性存在时优先于
已配置 aliases，包括其值无效的情况；无效/缺失模式或 alias 冲突使用基础颜色表，
`@dark` / `@light` 均不匹配。`defaultMode` 仅命名基础图，不自动激活条件；
`@os-dark` 仍独立读取系统偏好。

### 根变量统一缩放默认距离

`--scaling → --spacing → 默认 1x…9x` 是唯一缩放链。把 `$scaling:0.5@sm` 放在
html，在配置的 sm 断点将默认距离减半；无倍率时使用 fallback 1。根上直接覆盖
`--spacing` 会替换基础公式，同时改变默认档位。显式固定档位、固定长度及字体、
圆角等独立标尺保持原义；自定义档位通过引用 `--spacing` 选择联动。

仅在后代改变倍率不会重算根上已求值并继承的 spacing。现有 `preflightRoot` 仍是
显式主题重申点，始终使用 html 配色并遵循普通 CSS 求值；不新增局部密度配置。

## 5. 配色迁移

**Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.**

组件直接使用七个角色及其色阶，集中配置物理色板。不要再为 background、hover、foreground 或每个组件另造一层颜色 token。

| 角色 | 默认色板 | 用途 |
| --- | --- | --- |
| `primary` | ink | 重点与主要操作。 |
| `neutral` | gray | 界面、背景、边框、普通文本。 |
| `focused` | 当前全局 neutral | 操作焦点。 |
| `success` | jade | 成功。 |
| `warning` | amber | 注意。 |
| `failure` | red | 错误，替代 destructive。 |
| `general` | blue | 一般信息，替代 info。 |

这是视觉变更：0.5.2 的主色默认来自 teal，界面颜色多来自 gray。下面的映射按用途迁移，**不保证颜色值或画面完全一致**。

### 替换旧颜色 token

Standard 不再默认提供 `background`、`foreground`、`border`、`emphasis`；Official 的 `design.ts` 及其语义颜色别名已删除。检查 class、CSS 变量引用、shortcuts、recipes 和旧别名覆盖。

| 0.5.2 token / 用途 | 建议替换 |
| --- | --- |
| `background`、`card`、`popover` | `neutral-100` |
| `foreground`、`card-foreground`、`popover-foreground` | `neutral-950` |
| `border`、`emphasis` / `border-strong` | `neutral-500` / `neutral-600`；控件边界需另外检查对比度。 |
| `primary` / `primary-foreground` | 旧深色主色表面可用 `primary-900` / `primary-100`，并检查所选色板与模式。 |
| `neutral` / `neutral-foreground` | `neutral-300` / `neutral-950`；旧 `neutral` 是浅表面，不能统一替换成 `neutral-900`。 |
| `muted`、`readonly`、`hover` / `muted-foreground`、`placeholder` | 表面 `neutral-200` / 文本 `neutral-900` |
| `hover-foreground`、`selected-foreground` | `neutral-950` |
| `accent` / `accent-foreground` | 重点表面 `primary-200` / 文本 `primary-950` |
| `selected` | 普通界面选中态 `neutral-400`；需要强调时用 `primary-400`。 |
| `input` | 控件边界按用途选 `neutral-700` 或更强色阶，并检查对比度。 |
| `ring` / `invalid` | `focused-900` / `failure-900` |
| `success`、`warning`、`destructive`、`info` | 分别为 `success-900`、`warning-900`、`failure-900`、`general-900`。 |
| 上述状态的 `*-background` / `*-border` / `*-foreground` | 对应角色的 `150` / `500` / `950`。 |
| `backdrop` | `neutral-950/32`；遮罩色会随色板与模式变化。 |

例如 `bg-color:$color-card` 改为 `bg-color:neutral-100`，CSS 的 `var(--color-foreground)` 改为 `var(--color-neutral-950)`。引擎仍支持应用自定义变量，但迁移组件时应清理不再使用的旧颜色别名。

新设计遵循色板用途：`100/150` 页面与浅背景，`200/300/400` 普通/悬停/选中背景，`500/600/700` 边框，`800/850` 实色填充，`900/950` 文本。模式切换不改变色阶编号。`800/850` 不保证能搭配白字；焦点与控件边界需验证实际对比度。

### 声明可选色板，再通过属性选择

```css
@presets "standard,official";
@primary "gray,teal,blue";
@neutral "sage,gray,slate";
@focused "teal,blue";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@teacss;
```

列表仅声明可选项，**不会把第一个值变成默认值**。若要尽量保留旧版 teal 主色、gray 界面与 teal 焦点色，可在以上配置基础上选择：

```html
<html data-css-primary="teal" data-css-neutral="gray" data-css-focused="teal">
```

这只保留物理色板，旧别名与组件样式仍需迁移和视觉检查。

不设置 focused 时，它逐档跟随全局 neutral，并保留已有全局默认覆盖。仅声明 `@focused` 选项不会改变默认映射；html 的有效 focused 选择使用独立色板。

候选仅接受 Standard 原始内置物理色板名称。覆盖内置值不会改变其身份，自定义颜色名可用于普通 utility，但不能加入候选。有效色板必须具有全部 12 个色阶：`100 150 200 300 400 500 600 700 800 850 900 950`。不能指向角色或间接引用角色，模式覆盖也受此限制。

候选诊断报错时，检查内置色板名称、有效档位完整性及直接/间接角色引用，包含 `preflightBase` 和 `var()` fallback；不要关闭诊断绕过。

重复 CSS 列表去重并集、确定性排序；删除某角色的所有列表即清空其候选。程序化消费者通过 `resolveEntryConfig()` 读取 CSS 入口；没有公开候选数组字段。运行时切换已声明的根属性值无需重新生成。

## 6. Utility 语法

普通规则必须是顶层 `property:value`，裸名称只用于注册过的 shortcut。

| 0.5.2 | 0.6.9 |
| --- | --- |
| `divide-x`、`divide-y` | `divide-x-width:1`、`divide-y-width:1` |
| `space-x-reverse`、`space-y-reverse` | `space-x-reverse:on`、`space-y-reverse:on` |
| `space-a-reverse`、`space-c-reverse` | `space-inline-reverse:on`、`space-block-reverse:on` |
| `mask-g-linear`、`mask-g-radial`、`mask-g-conic` | 各自增加 `:on` |

保留重要性和条件顺序：`space-x-reverse!@hover` → `space-x-reverse:on!@hover`。激活值只接受 `on`；`mask-g:linear` 是另一个单源规则，无需改成上表形式。

检查 class 字符串、recipes、shortcuts、safelist、`@apply`、编译输入和动态拼接。退休裸 token 不再生成 CSS，`cn` 仍会把它们作为未知名称保留。Official 的 `card`、`btn` 等已注册结构类可以继续使用，不要给所有裸名称机械增加冒号。

分隔线宽度需要人工检查：旧 `divide-x divide-x-width:2` 生成 1px，迁移后的组合会生成 2px。应只留下实际需要的宽度。

## 7. 组件与生成结果

使用 Official 时保留完整 `presetOfficial()` 对象；只抽取 shortcuts 会漏掉 prose 规则。重新构建后检查这些行为变化：

- **隐藏与 reset：** Standard 默认提供元素 reset。`hidden` 使用 `display:none!important`；`until-found` 恢复标签原生 display。显示元素应移除 `hidden`，普通 display class 或普通内联样式不能将其显示。默认与按需 preflight 都包含此规则，禁用 preflight 后需由应用提供 reset、隐藏规则及所需变量。
- **组件归属：** 方向修饰符更新直属部件并保留条件；嵌套组件的状态不应影响外层部件。检查自定义包裹层、逻辑方向和 RTL。
- **Field：** error 放在所属 field 内、关联来源之后。自动错误读取直接控件或直属 `input-shell`、`floating-label`、`field-row` 内的直接控件。更深结构需显式暴露受支持来源的 `aria-invalid` 或自行控制错误可见性，同时保留 `aria-describedby`。
- **Swap / Toggle / Modal：** Swap 原生 input 在直属 faces 之前，indeterminate 优先于 active；Toggle 包裹模式跟随直接 input 和 disabled fieldset。检查 reduced motion；Modal/Sheet 在 hidden 状态停止运动。
- **尺寸：** Dropdown 最小 inline size 使用 spacing 32 并受视口限制；Modal footer 使用 spacing scale。覆盖 modal padding 时同步检查 footer 几何关系。

Standard 规则的修正也可能改变依赖旧行为的样式：

- 无效括号、变量及越过声明边界的值不会回退为原始 CSS。
- shorthand 在其 component 覆盖之前输出。检查组合声明，以及 `line-clamp` 与 display/overflow 的搭配。
- 命名 shadow 使用全局层结构；局部颜色通过 `shadow-color`、`inset-shadow-color`、`text-shadow-color` 覆盖。完整运行时 shadow 用显式原始变量值。
- `DEFAULT` 统一引用无后缀变量，不再通过补写 `--*-DEFAULT` 规避问题。
- 关键字形状的 animation 名称能正确选择 keyframes；`iterations: 0` 正确禁用迭代。

配色使用普通零特异性 html 选择器，基础值只输出一次，mode 仅输出差异，候选映射彼此独立；不再生成颜色 scope 或专用失效辅助规则。浏览器和优化器仍需保留根模式条件与变量引用的语义。具体组件标记见 [Official](../../packages-presets/preset-official/README.md)，浏览器复验方法见[维护指南](maintaining.md#verification)。

### 0.6.3 新增的可选 commons

0.6.2 用户无需改写已有组件；这三个名称按需使用，不自动替换现有类。

| 新类 | 使用方式 |
| --- | --- |
| `focus-shadow` | 实际焦点元素自身的 `:focus-visible`，2px 阴影环、1px 间隙，强制配色恢复系统 outline。间隙默认白色，非白表面需在同元素配置匹配的 `shadow-outline-offset-color:*`。 |
| `focus-shadow-flat` | 独立完整的零间隙模式；与普通模式互斥选择。`cn` 保留两个名称，也不会删除已有 native focus owner。 |
| `overlay-content` | `d:flex flex-direction:column gap:4 p:4` 的完整组合。原生外框使用 `popover-content p:0 gap:0`，内部使用 `overlay-content`；已带 padding 的 Viewport 内部使用 `overlay-content p:0`。 |

焦点环是固定几何尺寸，不跟随 `--spacing`；内容 padding/gap 跟随间距缩放。
保留原生 Popover、Viewport 宽度扣减、测高、隐藏与焦点管理。不要同时把两种
focus mode 放在同元素，不要把无条件 flex 的内容类放在原生 Popover 元素上。
Astro、React 各自维护 recipe、variants 和运行时，通过 Official 类与 Standard
规则共用 CSS；本版本不提供共用 recipe。详见 [Official 参考](../../packages-presets/preset-official/README.md)。

## 8. 升级验收

1. 检查 manifest 与锁文件中 TeaCSS 版本一致；应用运行时导入均来自 `@teacss/classes`。使用 VS Code 扩展时一并更新。
2. 搜索旧 `@preset`、theme 配置、DOM class 标记、颜色别名、裸 utility、merger API；逐项迁移。单独检查 recipe 定义，避免替换 JSX 和调用方的 `className`。
3. 执行项目原有的类型检查、测试和生产构建，重新生成 CSS；不要只验证开发服务器。
4. CLI 项目先使用原命令加 `--check` 检查配置，再执行实际生成命令并加 `--unmatched error`。其他适配器可开启 `unmatched: "error"`。
5. 在浏览器检查全局配色、scheme、根倍率响应式切换、无效后代颜色标记、group/peer、焦点/禁用/错误/隐藏状态、嵌套组件、RTL，以及调用方样式覆盖。比较迁移前后关键页面。
6. 按项目用法复验 CSS Modules、`@apply`、完整/按需 preflight 与压缩输出。复用 recipe 的库需检查跨包 `extend` 与 `VariantProps`。

`--check` 只解析配置；unmatched 诊断会忽略无关名称；`cn` 不校验 CSS。它们都不能代替旧裸 token 排查和页面验收。

本仓库维护者另外执行 `bun run verify`，再按[发布流程](maintaining.md#releases)处理。提交版本号与推送代码不会自动发布 npm 包或 VSIX。

## 可选：新增根语言条件

这是 0.6.2 新增能力，不是每个项目都必须迁移的配置。快速显示不同语言文本可直接写条件，无需 shortcut：

```html
<html lang="zh-CN">
  <body>
    <span lang="zh-CN" class="d:none!@!lang-zh-CN">你好</span>
    <span lang="en" class="d:none!@!lang-en">Hello</span>
  </body>
</html>
```

支持完整 BCP 47 标签结构，按完整根 `<html lang>` 值匹配，忽略 ASCII 大小写，不做 trim、父语言回退或别名归一。`zh`、`zh-CN`、`zh-Hans` 各自独立。局部 `lang` 用于描述内容语言，不切换条件；翻译、SSR 初始语言和 `dir` 由应用负责。

`lang-` 前缀保持小写。若旧项目自定义 breakpoint 名称以 `lang-` 开头，应重命名以避开新增保留空间。无需把语言标签强制转成全小写或截断为主语言。

## 扩展作者补充

只使用现成 preset 与适配器的应用可跳过此节。

| 自定义代码 | 需要调整 |
| --- | --- |
| 普通静态/动态 rule 与有效 matcher | 输入需有顶层 `property:value`；hook 也不能将未注册裸输入伪装成普通 utility。 |
| `makeShorthandRules` 及相关类型 | 改为明确的声明规则或真实 shortcut。删除 `false` prefix/name、`bareExclude` 和空枚举值。 |
| 手动构建 shortcut 展开上下文 | 仅已注册 shortcut 的内部展开能获得前缀访问能力，应用创建的数组与上下文不能授予该权限。 |
| `customToTheme`、`diagnoseCustom` | 删除第三个 `baseTheme` 参数；前两个参数保留。 |
| `hasBaseThemeValue` | 导出已删除，移除依赖。 |
| `CustomToThemeResult`、`ResolveEntryResult`、Rsbuild `generateEntryCss` 返回值 | 不再包含 `undeclared`。 |
| `ThemeVariant`、`EntryCustomBlock.theme`、`CustomPrelude` 的 theme 分支 | 随 whole-theme 功能删除。 |
| 自定义诊断消费 | 移除 `undeclared-theme-variable`、`invalid-theme-prelude` 分支；已删除的 theme 语法报告 `removed-theme`。 |

Standard 不拥有 shortcut；CSS layer 不决定所有权。更多实现边界见[集成作者指引](../../skills/teacss/references/integration-authors.md)。
