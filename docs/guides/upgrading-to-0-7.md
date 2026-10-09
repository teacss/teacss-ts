# 从 TeaCSS 0.6.9 升级到 0.7.2

TeaCSS 0.7.0 已发布到 npm 和 VS Code Marketplace。将使用中的 TeaCSS 包统一到 `0.7.0`，
迁移下列类名后重新生成 CSS。本版还新增 `box-shadow:none` 原生重置。

从更早版本升级时，先按 [0.6 升级指南](upgrading-to-0-6.md) 升到 0.6.9。
从 0.6.9 升级时，先完成下方“Alignment 前缀改为缩写”，再依次处理 0.7.1 与 0.7.2 的变化。

## 下一版本（版本号待定，未发布）

Color aliases and focus binding (accepted v11, not released):

| Removed | Replacement |
| --- | --- |
| `@focused "lime,gray";` and html `data-css-focused="lime"` | `@custom focused "lime";` |
| Switching primary and focused together on html | `@custom focused "primary";` |
| `@focused "gray";` and html `data-css-focused="gray"` | `@custom focused "gray";` or use the default when neutral is gray |

The seven role defaults remain unchanged. Other six role lists keep their behavior.
`@custom office "indigo";` registers a site dictionary alias; components consume
`office-<step>`. Alias targets need all 12 scale steps; aliases cannot target aliases.
No compatibility aliases are retained.

Official 新增四个无触发器的外观（`look-dimmed`、`look-pressed`、`look-faded`、`look-faded-down`），
使用方按自己的触发器追加条件，例如 `look-dimmed@data-disabled`。三个把外观绑在原生触发器上的
公共名字删除，没有别名：

| 删除 | 替代写法 |
| --- | --- |
| `control-disabled` | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` |
| `field-disabled` | `look-dimmed@disabled cursor:not-allowed@disabled look-dimmed@aria-disabled cursor:not-allowed@aria-disabled` |
| `press-scale` | `transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active` |

`control-base`、`field-base`、`checkable-base` 及使用它们的组件禁用外观不变，生成的 CSS 逐字节相同。
框架组件库（如 Base UI 的 `data-disabled`）可以改写为 `look-dimmed@data-disabled`，不必再抄 `opacity:64`。

同一版本还把焦点环、组件状态、显示切换与密度按同一规则整理：Official 只描述样子，触发条件由使用方写。
以下名字删除，没有别名：

| 删除 | 替代写法 |
| --- | --- |
| `focus-ring`（含 `--flat`、`--inset`） | `look-ring@focus-visible`、`look-ring-flat@focus-visible`、`look-ring-inset@focus-visible` |
| `focus-shadow`、`focus-shadow-flat`、`focus-shadow-within` | `look-ring-shadow@focus-visible`、`look-ring-shadow-flat@focus-visible`、`look-ring-shadow@focus-within` |
| `focus-proxy` | `look-ring@[&:has(>:is(input,textarea,select):focus-visible)]`（`dropzone`、`swap`、`toggle` 已内置） |
| `btn--compact` 等六个 `--compact` | 在控件或容器上加 `compact`，容器内全部控件变为 24px |
| `toast--top`、`toast--middle`、`toast--bottom` | 默认在底部；顶部 `i-t:[max(1rem,env(safe-area-inset-top))] i-b:auto`，居中 `i-t:0 i-b:0 juc:center` |
| `carousel-control--top`、`carousel-control--bottom` | `i-x:0 m-x:auto i-t:-12`、`i-x:0 m-x:auto i-b:-12` |

以下组件不再预置触发器，按需自己写：

| 组件 | 现在要写 |
| --- | --- |
| `toast-motion` | `toast--shown@<打开条件>`，进场 `look-faded-down@<打开条件>@starting`（原来固定为 `data-state=open`） |
| `tooltip-content--motion` | 原生 `[open]` 已内置；框架写 `look-shown@data-open` |
| `collapse` 系列的 `data-open` | `collapse--open@data-open`、`collapse-content--open@in-data-open`、`collapse-icon--open@in-data-open` |
| `checkbox-indicator`、`checkbox-indicator-mixed` | `opacity:100@peer-checked d:none@peer-indeterminate`、`opacity:100@peer-indeterminate` |
| `menu-indicator`、`choice-marker` | `opacity:100@in-aria-[checked=true]`、`opacity:100@in-aria-[current=true]` |
| `breadcrumb-link` | 当前页 `breadcrumb-link--current@aria-[current=page]`，悬停下划线 `decoration-line:underline@hover` |
| `dock-item` | `dock-item--current@aria-[current=page]` |
| `avatar`、`avatar-image`、`avatar-fallback` | 用原生 `hidden` 属性代替 `data-avatar-hidden` |
| `otp-slot`、`dropzone` | `z-index:1@data-active`、`dropzone--active@data-dragover` |

`modal` 与 `sheet` 只在原生 `dialog` 关闭时隐藏，框架渲染的 `div` 弹层不再被 `d:none` 藏住。
`checkbox`、`radio`、`toggle` 的原生与 ARIA 选中态不变；框架可写 `radio--checked@data-checked` 等。

密集表格与表单（v09）：

- 表格行保持 32px 加行线：单元格内距改为 4px，并有 32 加 1px 的最小高度，文字在其中居中。
  `table compact`（或单元格上的 `compact`）把行里的控件变成 24px，上下各留 4px，不用再写 `p-y:1`。
  覆盖过单元格 `p-y` 的项目，行高仍由最小高度兜底。
- 浮层有了层级：`modal`、`sheet` 组合 `surface-overlay`，`dropdown-panel`、`popover-content` 组合 `surface-popup`，
  `tooltip-content` 加 `shadow:4x`。边框保留。这是视觉变化，不改类名。
- 深色模式阴影：Standard 的外阴影每层颜色外包一层 `var(--shadow-ambient, …)`，浅色不设该变量，计算值不变；
  深色设为 `rgb(255 255 255 / 0.12)`。`shadow-color:` 仍然优先。生成的 CSS 文本变化，用快照比对的项目需刷新。
- 新增 `field-group--inline`：标签左、控件右的录入表单；`field` 在其中变为 `display:contents`，
  写在 `field` 上的背景或边框不再渲染。
- 新增 `table-sort` 与 `table-sort--ascending`、`table-sort--descending`：
  `<th aria-sort="ascending" class="table-sort table-sort--ascending@aria-[sort=ascending] table-sort--descending@aria-[sort=descending]">`。
  选中行继续用 `bg-color:primary-200`；可编辑单元格写 `look-ring-inset@focus-within`。

圆角规范（v10）：

- 菜单项（`menu-action`）、`listbox-option`、自定义 select 的选项圆角从 3px 改为 4px，与 8px 面板、4px 内距同心。
- `radio`、`status` 画圆改用 `rd:50%`，形状不变、生成的 CSS 文本变化。
- 标记里统一写 `rd:Nx`；`rd:$radius-Nx` 只在 CSS 模板里用。正方形画圆写 `rd:50%`，不写 `rd:100%`。

## 从 0.7.1 升级到 0.7.2

将使用中的 TeaCSS 包统一到 `0.7.2` 并重新生成 CSS。本版有一项破坏性变更和若干默认外观变化。

- **移除 `--scaling`（破坏性）。** `--spacing` 默认改为 `0.25rem`，是唯一的距离旋钮。
  `$scaling:0.5@sm` 改为 `$spacing:0.125rem@sm`；整体缩放改用浏览器缩放或根字号。
- **`000` 实色文字级。** 每个色系新增 `000`（Radix 的 contrast color），`800`/`850` 实色上的文字
  写 `<role>-000`。缺少 `000` 的自定义色系回退为白。
- **信号色按形态使用。** neutral 用全部色阶做结构；primary 只用品牌面（`800` + `000`）、值（`900`）、
  选中（`200`，悬停 `300`，文字 `950`）；四个状态色只用 `900`、`200` + `950`、`900` + `neutral-100`。
  旧写法与新写法的对照见 Skill 的 `references/upgrading.md`。
- **品牌面只保证 3:1。** `000` 叠 `800`/`850` 只保证 Radix 第 9 级的 3:1，不是 4.5:1 正文对比度：
  浅色 `gold-800` 上的白字只有 3.64:1，`jade` `blue` `red` 也在 3.1–3.9 之间。组件库默认按钮
  或其他须保证 4.5:1 文字的地方改用标准面 `primary-900` + `neutral-100`（全部色系两种模式 ≥ 4.6:1）。
- **焦点环的例外。** 焦点环默认写 `focused-900`（≥ 3:1）。会以降低透明度显示的部件（如仍可聚焦的
  禁用 tab）和画在图片上的焦点环写 `focused-950`：64% 透明度下 `focused-900` 只剩约 2.6:1。
- **色板值。** 浅色 `yellow orange amber blue cyan` 的 `900`、深色 `jade blue` 的 `850` 与 `orange` 的
  `800` 略微压深以满足对比度；类名不变。
- **Official 默认几何。** `table` 一行 32px（14/20 文字、上下 6 左右 12 内距、12px 表头）；
  圆角改为控件 4px、小件 3px、面 8px（`tab-list` 6px）；新增 `btn--compact` 等六个 24px 紧凑修饰符。
- **字体栈。** `sans` 与 `mono` 在 IBM Plex 之后补简体中文回退。

## 从 0.7.0 升级到 0.7.1

将使用中的 TeaCSS 包统一到 `0.7.1` 并重新生成 CSS。

- 内置的 Boxicons Brands 图标集改名为 `logo`：`icon:brands-github` 改为
  `icon:logo-github`。旧名称不再识别，也没有别名；替换 HTML、`@apply`、recipe 和
  safelist 中的 `icon:brands-*`。
- `lime` 改用 Yiplex 品牌青柠：`800` 为 `#BAC836`（深色模式 `#C6D43B`），`850`
  为按下态，`900/950` 为橄榄与苔墨文字。类名不变，颜色变化后请检查使用 `lime`
  的界面；`800/850` 仍是亮色实色，需要深色文字。

## Alignment 前缀改为缩写

Standard 的九个 Alignment utility 只保留三字母前缀。旧前缀直接失效：不再生成 CSS、
不出现在补全中，也没有别名或自动转换。生成的 CSS 属性、值和级联顺序不变。

| 0.6.9 | 0.7.0 | CSS 属性 |
| --- | --- | --- |
| `justify-content:` | `juc:` | `justify-content` |
| `justify-items:` | `jui:` | `justify-items` |
| `justify-self:` | `jus:` | `justify-self` |
| `align-content:` | `alc:` | `align-content` |
| `align-items:` | `ali:` | `align-items` |
| `align-self:` | `als:` | `align-self` |
| `place-content:` | `plc:` | `place-content` |
| `place-items:` | `pli:` | `place-items` |
| `place-self:` | `pls:` | `place-self` |

```html
<!-- 0.6.9 -->
<div class="d:flex justify-content:space-between align-items:center@md">...</div>
<!-- 0.7.0 -->
<div class="d:flex juc:space-between ali:center@md">...</div>
```

值、任意值、变量、`!`、条件后缀和分组写法都不变，例如 `ali:last`、`plc:[center_space-between]`、
`{juc:center;ali:center}@hover`。

需要替换的位置包括 HTML / JSX 类名、`@apply`、`cn` / `recipe` 的默认值、变体与调用方类名、
safelist、shortcut 定义、测试中的类名和生成 CSS 的选择器期望。不要替换普通 CSS 声明、
`style` 对象键、CSSOM 或 computed-style 读取中的属性名，它们仍是完整的 CSS 属性。

替换后检查：

1. 用 `rg -n '(justify|align|place)-(content|items|self):\S'` 查找残留类名；冒号后紧跟值的
   通常是 utility，带空格的是 CSS 声明，压缩 CSS 需逐条判断。
2. 开启 `unmatched: "warn"` 重新构建；旧前缀不保证得到迁移提示，以扫描结果为准。
3. 检查 `cn` / `recipe` 结果：`pli` / `plc` / `pls` 仍覆盖对应的两个单轴前缀，
   未替换的旧字符串会作为未知声明保留下来。
