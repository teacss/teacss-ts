# TeaCSS 使用指南

已实现 TeaCSS 语法的实用上手指南。

权威的语言定义见 [docs/proposals/v00-teacss.md](../proposals/v00-teacss.md) —— 已实现的原子语言、shortcuts、recipes 的单一记录。本文是它的快速实用版。

> 语法用冒号、不用连字符:写 `p:4`、`bg-color:red-500`,而不是 `p-4`。

## Token 形态

```txt
(property:value | keyword)[!](@cond)*
```

- `property:value` —— 按第一个 depth-0 的 `:` 切分(`p:4`、`bg-color:red-500`)。
- `keyword` —— 由静态规则匹配的裸 token(`flex`、`hidden`、`border-box`)。
- 值后紧跟 `!` = `!important`(`bg-color:red-500!`)。
- `@cond` —— 零个或多个尾随条件。
- `()` 和 `[]` 是原文区:内部的操作符按字面照搬。

## 值

- **scale 值由规则驱动**:`p:4` 可生成 `padding: calc(var(--spacing) * 4)`。负值写在值里(`m:-4`),没有 `-m:4` 这种写法。
- **调色板颜色要带色阶 `100…950`**(语义编号:100/150 背景、200/300/400 交互、500/600/700 边框、800/850 实底、900/950 文字;`150`/`850` 为半档):`bg-color:red-500` → `var(--color-red-500)`。不带色阶的裸名当作 CSS 原始值:`text-color:red`、`text-color:transparent`、`text-color:#fff`。
- **透明度**接在颜色后,用 `/NN`:`bg-color:red-500/50` → `color-mix(… 50%, transparent)`。
- **主题变量**用 `$`:值侧是引用(`m:$gap` → `var(--gap)`),属性侧是定义(`$size:2.5rem` → `--size:2.5rem`)。
- **任意值**用 `[]`,空格写成 `_`:`m:[1rem_2rem]`、`border:[1px_solid_red]`;`\_` 表示字面下划线。

## 条件 —— `@` 轴

`@` 把"相对被样式元素的每一种选择器或条件"统一起来。条件可以叠加,语义恒为 AND;**最右端的元素就是被样式化的那个**。

| 示例 | 生成 |
| --- | --- |
| `text-color:red-500@hover` | `…:hover` |
| `text-color:red-500@!disabled` | `…:not(:disabled)`(NOT 前缀) |
| `text-color:red-500@group-hover` | `.group:hover …` |
| `text-color:red-500@data-[state=open]` | `…[data-state="open"]` |
| `text-color:red-500@>li` | `… > li` |
| `text-color:red-500@::after` | `…::after` |
| `text-color:red-500@md` | `@media (min-width: …)` |
| `text-color:red-500@container-sm` | `@container (min-width: …)` |
| `text-color:red-500@dark` | `.dark …` 或 `@media (prefers-color-scheme: dark)` |
| `flex@supports(display:grid)` | `@supports (display:grid)` |

书写顺序遵循 selector-first:先写目标/选择器条件,再写状态/关系,最后写媒体/环境。引擎会按 selector-first 规范化输出。

## 分组 `{…}`

分组用于局部 DRY。它会展开成原子 token,本身不产生 CSS;`}` 之后的 `@cond` 分配给组内每条声明。

```txt
{bg-color:red-500;text-color:white;p:4}@hover  →  bg-color:red-500@hover text-color:white@hover p:4@hover
```

## 主题与模式

`teacss.config.ts` 的 `theme` 定义设计 token。你写的主题值与默认值**深合并**;要替换整个类别(而不是合并),用 `{ $reset: true, … }`。

`theme.colors` 是默认模式,`theme.modes` 声明各模式的覆盖。

```ts
theme: {
  colors: { red: { "01": "…", /* … */ "12": "…" } },
  modes: { dark: { colors: { slate: { /* 100…950 */ } } } },
  modeTrigger: "class", // ".dark …";或用 "media" 走 prefers-color-scheme
}
```

token 编译成 `:root` 下带命名空间的 CSS 变量。模式会覆盖这些变量,所以 `bg-color:red-500` 和 `$var` 引用都会随模式自动切换。

## Shortcuts

Shortcuts 是命名的 token 复用,编译成同名 class,输出到 `shortcuts` 层。

```ts
shortcuts: {
  btn: "inline-flex align-items:center p:4 rounded:md",
  "btn-green": "text-color:white bg-color:green-500",
}
```

动态写法:

```ts
shortcuts: [
  [/^btn-(.*)$/, ([, c]) => `bg-color:${c}-04 text-color:${c}-12 p:2`],
]
```

## Recipes

Recipes 是结构化、config-driven 的组件样式。它一律全量生成,不依赖源码扫描。

```ts
recipes: [
  defineRecipe({
    name: "button",
    part: { root: "inline-flex p:4 rounded:md", icon: "square:4", label: "" },
    variant: {
      size: { sm: { root: "h:8" }, md: { root: "h:10" } },
      tone: { primary: "bg-color:blue-500 text-color:white", neutral: { root: "bg-color:slate-200" } },
    },
    compoundVariants: [{ when: { size: "sm", tone: "primary" }, then: "gap:1.5" }],
  }),
]
```

每个 `(part, stage)` 编译成一个基于 `data-scope`、`data-part`、`data-*` 的 `:where()` 选择器:

```css
:where([data-scope="button"][data-part="root"]) { … }                         /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }         /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … } /* compound */
```

**覆盖契约**:recipe 选择器是特异性为 `0` 的 `:where()`,位于 `recipes` 层,因此任何 utility、shortcut 或用户的 `className` 都能盖过 recipe 的默认值。

DOM 契约是给元素设置 `data-scope`、`data-part` 和相关的 `data-*` 属性。把 props 转成 `data-*` 的运行时 helper 不在当前语言契约范围内。

## 层级

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-10) recipes(-5) dynamic(-1) default(0)
```

数字越大,输出越靠后,在正常源序里优先级越高。`default` 层的工具能覆盖 recipe;`!important` 永远最高。设 `outputToCssLayers: true` 可把输出包进原生 `@layer` 块。
