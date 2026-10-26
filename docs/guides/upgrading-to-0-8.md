# 升级到 TeaCSS 0.8.x

本指南覆盖 0.7.2 到 0.8.0，以及之后的 0.8.x 补丁版本。

## From 0.8.4

The defaults now use Geist fonts, role-based materials and explicit typography
roles. Regenerate CSS after migration; removed names have no aliases.

### Removed and renamed classes

| Removed | Replacement |
| --- | --- |
| `text-1x` … `text-9x` | `label-Nx` for single lines, `prose-Nx` for paragraphs |
| `text-control`, `text-label` | `label-2x`; retain the old label weight with `font-weight:5x` |
| `text-body` | `prose-2x` |
| `text-caption`, `text-dense` | `label-1x` |
| `text-description` | `prose-2x m:0` |
| `text-eyebrow` | `label-1x letter-spacing:[0.12em] text-transform:uppercase` |
| `text-field` | `label-2x font-family:inherit` |
| `prose`, `prose-hans`, `prose-hant` | `article`, `article-hans`, `article-hant` |
| `surface-card`, `surface-panel` | `material-surface` |
| `surface-popup` | `material-menu` |
| `surface-overlay` | `material-dialog` |

Each label, prose and heading role has a `-mono` variant. All 54 names share
one Classes merge group. Roles have fixed metrics with no implicit breakpoint;
controls retain 16px below `sm`. Heading defaults now have weight 600; `strong`
uses 600 in labels and prose, and 700 in headings.

### Radius steps

At a 16px root, `rd:7x` changes from 20px to 24px, `rd:8x` from 24px to 32px,
and `rd:9x` from 32px to 48px. Steps 1x–6x are unchanged. All still multiply
`--T-radius-factor`; steps 5x and above remain for marketing pages.

### Fonts

Geist Sans and Geist Mono replace IBM Plex Sans and IBM Plex Mono as the first
stack entries. The package includes variable Latin and Latin Extended WOFF2
subsets under SIL OFL 1.1. Chinese fallbacks remain; `classic` retains IBM Plex
Serif. The default reset consumes both fonts. There is no font opt-out;
overriding the variables keeps the bundled font-face declarations.

```css
html {
  --font-family-sans: Arial, sans-serif;
  --font-family-mono: Consolas, monospace;
}
```

Geist Sans supports tabular digits but not a slashed-zero toggle. Geist Mono
already has equal-width digits and a slashed zero.

### Materials and root style

The materials are `material-surface`, `material-sunken`, `material-tooltip`,
`material-menu`, `material-dialog` and `material-fullscreen`. They supply role
fills, a 1px border, radius and elevation. They set no text color or hover state.
Components compose their material, so remove obsolete hand-written fill and
border overrides unless they are intentional.

Set `data-css-surface="hairline"` or `"layered"` on `<html>`. Missing, empty and
unknown values use hairline; descendants cannot switch it. Use
`bg-color:neutral-100 bg-color:neutral-150@surface-layered` for the page.

### Buttons and motion

Compose `btn` with `btn--primary`, `btn--outline`, `btn--neutral`, `btn--minimal`,
or one of `btn--general`, `btn--success`, `btn--warning`, `btn--failure`.
`btn--large` adds a 48px minimum height and an 18px marketing label.
Application labels stay within 1x–3x; enlarge the hit area separately.
Variants keep at least 4.5:1 text
contrast in both modes with every built-in primary choice and default neutral
and state palettes. Pressed feedback does not scale; hover transitions take 100ms.

Loading buttons keep content in a plain `span`. Mark busy and prevent duplicate
activation immediately, then mount `btn-spinner` after about 500ms only if the
request remains pending. Busy without a spinner leaves the label visible;
busy with a direct spinner child hides it with opacity and preserves width.
Applications own the delay, completion/error feedback and unmount cleanup.
Existing busy markup with a spinner still displays it immediately.

Primary retains the `primary-900` contrast solution. State variants now use
`950` when pressed even without hover. Match ordinary buttons to the surface
style, use minimal Cancel actions, and explain state and disabled actions in
nearby text. `stat-value` now uses 24px at all widths. `icon-crossfade` now
transitions opacity only over 150ms; remove blur and scale poses from default
icon swaps. `sheet-motion` takes 150ms and all sheet directions enter from a
4px offset. `look-faded-down` also moves 4px; `modal--motion` takes 150ms.

## 从 0.7.2 升级到 0.8.0


TeaCSS 0.8.0 已发布到 npm 与 VS Code Marketplace。
从更早版本升级时，先按 [0.7 升级指南](upgrading-to-0-7.md) 升到 0.7.2。
本版含多项破坏性变更：删除的名字没有别名，按下列替换表迁移后重新生成 CSS。

Color aliases and focus binding:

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

## 从 0.8.1 升级到 0.8.2

`@teacss/astro` 的集成导出从 `teacss` 改名为 `pluginTeacss`，与其他适配器一致。旧名字没有别名：

```ts
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({ integrations: [pluginTeacss()] });
```

下列名字删除，没有别名：

| 删除 | 替代写法 |
| --- | --- |
| 从 `teacss` 主入口导入 Standard 常量表 | 从 `@teacss/preset-standard/constants` 导入 |
| `@teacss/cli` 注册的 `teacss` 命令 | 安装 `teacss`，命令由它提供 |
| `@teacss/rsbuild` 的 `generate`、`optimize`、`transformCss`、`resolveMinify`、`DEFAULT_TARGETS` | 构建用 `pluginTeacss`；在构建之外编译入口用 `generateEntryCss` 加 `makeReadSources` |
| `@teacss/directives` 重复导出的 `customToTheme`、`diagnoseCustom`、`parseEntry`、`resolvePresets` | 从 `@teacss/config` 导入同名函数 |

## 从 0.8.2 升级到 0.8.4

0.8.4 没有需要迁移的改动，只更新版本号。0.8.3 没有发布。

## 从 0.8.5 升级到 0.9.0-alpha.1

0.9.0-alpha.1 只发布到 npm，VS Code 扩展仍是 0.8.5。需要注意的变化只有一处：

- 显式写了 `engine: "ts"` 的配置不再被环境变量 `TEACSS_ENGINE=rust` 或 `auto` 改走 Rust 引擎；
  `TEACSS_ENGINE=ts` 仍然强制所有生成器使用 TypeScript 引擎。没写 `engine` 或写 `"auto"` 的配置行为不变。

其余是与 `@teacss/engine` 0.8.5-alpha.4 的兼容修复（例如 Inspector 在 Rust 引擎下读取配置摘要），不需要改代码。

## 从 0.9.0-alpha.1 升级到 0.9.0-alpha.2

0.9.0-alpha.2 只发布到 npm，VS Code 扩展仍是 0.8.5，`@teacss/engine` 仍是 0.8.5-alpha.4。没有需要迁移的改动，主要是 Vite 构建提速。
唯一可见的变化：`css.transformer` 与 `build.cssMinify` 都是 lightningcss、生成的样式表里没有 `@import` 时，
`@teacss/vite` 不再先跑 Vite 的 `preprocessCSS`，产物因此少一条重复的 `-webkit-text-decoration:inherit;`，渲染结果不变。
依赖构建产物逐字节哈希的检查需要更新基线。

## 从 0.9.0-alpha.2 升级到 0.9.0-alpha.3

没有需要迁移的改动。`@teacss/core` 改为依赖 `@teacss/engine` 0.9.0-alpha.3，这一版只调整引擎包的工程结构，
引擎生成的 CSS 不变。自己安装了 `@teacss/engine` 的项目，请改用精确版本 0.9.0-alpha.3：它的 `latest` 标签仍指向 0.8.5-alpha.4。

## 从 0.9.0-alpha.3 升级到 0.9.0-alpha.4

只发布到 npm，VS Code 扩展仍是 0.8.5，`@teacss/engine` 仍是 0.9.0-alpha.3。大多是构建提速，另有两处可见变化：

- shortcut 引用带 `!`、被引用的成员又带条件时（`a: "b!"`、`b: "d:flex@hover"`），原来生成的 `d:flex@hover!` 不合语法、不产出 CSS；
  现在按语法 `body[!](@condition)*` 生成 `d:flex!@hover`。依赖原来「什么也不生成」的配置会多出这条规则。
- 一个类名展开后超过 10,000 个成员时不再生成 CSS，并打印一次警告
  `shortcut "<类名>" expands to more than 10000 members (repeats included) and matches nothing`。
  同一成员经由不同引用出现几次就算几次。正常配置远达不到这个数。

PostCSS、Rsbuild、Bun 与 Vite 插件的提速不改变产物。

## 从 0.9.0-alpha.4 升级到 0.9.0-alpha.5

只发布到 npm，VS Code 扩展仍是 0.8.5。没有需要迁移的改动。`@teacss/core` 改为依赖 `@teacss/engine` 0.9.0-alpha.4：
使用 Rust 引擎时，`generate` 不再默认向引擎请求 `extendedInfo`，热态生成更快，dev 模式下每次改动后的重新生成受益最多；
生成的 CSS 不变。自己安装了 `@teacss/engine` 的项目，请改用 0.9.0-alpha.4（它的 `latest` 标签已指向这一版）。

## 从 0.9.0-alpha.5 升级到 0.9.0

0.9.0 是正式版，npm 与 VS Code 扩展同时发布（扩展从 0.8.5 升到 0.9.0）。没有需要迁移的改动。`@teacss/core` 改为依赖
`@teacss/engine` 0.9.0 正式版，引擎代码与 0.9.0-alpha.4 相同，生成的 CSS 不变。集成默认仍用 TypeScript 引擎：
`engine: "auto"` 解析为 TS，只有 `engine: "rust"` 或环境变量 `TEACSS_ENGINE=rust|auto` 才启用 Rust 引擎。
自己安装了 `@teacss/engine` 的项目，请改用 0.9.0。

从 0.8.5 直接升级时，依次阅读上面 0.9.0-alpha.1 至 0.9.0-alpha.5 各节。

## 从 0.9.0 升级到 0.9.1

npm 与 VS Code 扩展同时发布。`@teacss/core` 改为依赖 `@teacss/engine` 0.9.1：Rust 引擎在 dev 每轮变更时不再跨 NAPI
复制全部 token，缓存命中的生成更快，产物与 0.9.0 逐字节相同。构建时打包字体的地址改写更快，产物不变。
自己安装了 `@teacss/engine` 的项目，请改用 0.9.1。

Vite 插件的 dev 服务器默认不再把 `css.transformer` 设为 lightningcss，改用 Vite 默认的 PostCSS；生产构建仍用 lightningcss
转换与压缩，`build.cssMinify` 不变。没有 PostCSS 配置时，Vite 跳过不含 `url()` 与 `@import` 的样式表，生成的大样式表因此
不再在每次保存时重新解析：20000 个工具类的项目，dev 下每次保存约快 20 ms。dev 样式表里字体地址写作 `URL(...)`，
浏览器按同一函数处理。

影响：你自己的 CSS 在 dev 与构建中走不同的转换器。dev 不再做 lightningcss 的语法降级与前缀补全，只有构建产物会做；
计算型缓动的修复在 dev 下仍然生效（x 坐标写成 `clamp(0, …, 1)`）。需要 dev 与构建一致时，在插件选项里显式写
`lightningcss: true` 或传入选项对象，dev 也会用 lightningcss；`lightningcss: false` 与显式的 `css.transformer` 行为不变。

## 从 0.9.1 升级到 0.9.2

npm 与 VS Code 扩展同时发布。最大的变化：**默认改用 Rust 引擎**。`@teacss/core` 改为依赖 `@teacss/engine` 0.9.3，
它的 `engineCompat.defaultMode` 是 `"auto"`：除非你明确写 `engine: "ts"`（配置或插件默认值里）或设置 `TEACSS_ENGINE=ts`，
生成都走 Rust 引擎；配置里有 Rust 不支持的部分（例如自定义 JS 规则、`configResolved` 钩子）或当前平台没有原生包时，
自动回退到 TypeScript 引擎并打印一次 `[teacss] engine: falling back to the TypeScript engine (原因 at 位置)`。
两种引擎的产物逐字节相同。回退原因的完整列表见 `@teacss/engine` 的 README。

需要继续用 TypeScript 引擎时，在配置里写 `engine: "ts"`。其余改动：

- 配置里的 `engine` 现在在所有集成里生效。之前 Vite、Bun、CLI、Astro 在读到配置前就选定了引擎，
  Rsbuild、PostCSS 与指令则让集成自己传的 `"auto"` 盖过配置，配置里的 `engine` 都不起作用。
- 优先级：配置或插件默认值里任一处写了 `engine: "ts"` 就用 TypeScript 引擎；否则配置优先于集成的默认值；
  都没写时由 `@teacss/engine` 的 `engineCompat.defaultMode` 决定。环境变量 `TEACSS_ENGINE` 仍然覆盖除显式 `"ts"` 以外的一切。
- 没写 `engine` 的直接调用 `createGenerator()` 从「总是 TypeScript」改为交给引擎包决定；引擎仍是 opt-in 时不加载原生模块。
- 引擎默认改用 Rust 后，当前平台没有可用的原生包时会打印一次
  `[teacss] engine: falling back to the TypeScript engine (engine-unavailable at @teacss/engine)`，生成照常进行。
- 插件默认值里的 `content` 与配置里的 `content` 现在合并，不再整体覆盖：CSS 入口用 `@source` 声明了文件时，
  通过插件默认值传入的 `content.pipeline` 不再被丢掉。合并规则与预设之间相同：include、exclude、filesystem、inline 按来源顺序拼接，
  任一处 `pipeline: false` 都会关闭 pipeline。

## 从 0.9.2 升级到 0.9.3

npm 与 VS Code 扩展同时发布，`@teacss/engine` 仍是 0.9.3，生成结果不变，没有需要迁移的改动。

- `@teacss/vite` 的入口改为在第一次调用插件钩子时才加载实现（core、runtime、config、指令等）。用 `vite`、`rsbuild`、`astro`
  命令行时没有可测差别（这些命令行本身就启用了 Node 的编译缓存）；自己在代码里调用构建 API、又没设 `NODE_COMPILE_CACHE` 的场景，
  1000 个类的小项目约快 4 ms。插件对象的形态与 `api.getContext()` 不变。

## 从 0.9.3 升级到 0.9.4

npm 与 VS Code 扩展同时发布，`@teacss/core` 改为依赖 `@teacss/engine` 0.9.4。生成结果不变，没有需要迁移的改动。

- `@teacss/vite` 与 `@teacss/bun` 里，`pluginTeacss({ engine: "ts" })` 这类只含 `engine` 的内联配置不再替换 CSS 入口的发现：
  0.9.3 会丢掉入口的 `@presets` 与 `@source`，只生成空样式表。现在它与 `pluginTeacss(undefined, { engine: "ts" })` 等价。
  含其他键的内联配置不变。
- TypeScript 引擎在 `dev` 模式（默认开启 `details`）下，每次生成只克隆一次规则、shortcut 与 variant，不再逐个工具类克隆。
  20000 个类 × 300 个文件的 `vite dev` 增量生成从 314–320 ms 降到 277–288 ms。Rust 引擎与构建模式不受影响。
- 自己读文件的集成（`@teacss/bun`、Rsbuild、指令）改为一次调用取回引擎的 token 并集，不再逐个文件取回。结果逐字节相同。

## 从 0.9.4 升级到 0.10.0

0.10.0 起 teacss-ts 是纯 TypeScript 生态，只发布 10 个库包：`@teacss/core`、`config`、`runtime`、`directives`、
`rule-helpers`、`autocomplete`、`classes` 与 `preset-standard`、`preset-official`、`preset-icons`。生成结果不变。

- 构建集成（`@teacss/vite`、`astro`、`rsbuild`、`bun`、`postcss`、`inspector`）、`teacss` 命令与 VS Code 扩展
  `yiqilaitech.teacss` 自 0.10.0 起由 [teacss-rs](https://github.com/teacss/teacss-rs) 以同样的名字发布，跑 Rust 引擎。
  0.9.4 是 teacss-ts 发布这些包的最后一个版本；`^0.9` 范围不会升到 0.10。`@teacss/cli` 与两个 language 包不再发布。
- 不带作用域的 `teacss` 包不再由 teacss-ts 发布。从 `teacss/core`、`teacss/preset-*` 导入的改为
  `@teacss/core`、`@teacss/preset-*`；CSS 入口里 `@presets` 列出的每个预设包都要直接安装，
  `@presets` 不再到 `node_modules/teacss` 里找预设。
- 删除 `engine` 选项（配置与插件默认值）和 `TEACSS_ENGINE` 环境变量，`@teacss/core` 不再依赖 `@teacss/engine`。
  去掉这些设置即可，生成一律走 TypeScript 引擎。

## 从 0.10.0 升级到 0.10.0-ts.1

TypeScript 版改用固定的预发布版本线：之后每次发布都是 `0.10.0-ts.N`（`N` 递增），19 个包全部发布在 `ts` 标签下，
不再动 `latest`。生成结果不变。

- 用 `@ts` 安装每一个 `@teacss/*` 包，例如 `npm install --save-dev @teacss/vite@ts vite @teacss/preset-standard@ts`。
  各包之间按精确版本互相依赖，混装 `@ts` 与 `latest` 会装出两份 `@teacss/core`。`^0.10.0` 这类范围不会选到预发布版本，
  需要写精确版本或 `@ts` 标签。
- 构建集成、`@teacss/cli`（命令 `teacss-cli`）与两个 language 包重新随 teacss-ts 发布。
- 适配器同名包、`teacss` 命令与 VS Code 扩展的正式版本和 `latest` 归 teacss-rs（Rust 构建）。
