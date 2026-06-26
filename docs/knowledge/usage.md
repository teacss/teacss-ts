# TeaCSS 使用指南

已实现 TeaCSS 语法的实用上手指南。

权威的语言定义见 [docs/proposals/v00-teacss.md](../proposals/v00-teacss.md) —— 已实现的原子语言、shortcuts 的单一记录。本文是它的快速实用版。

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

## 配置:CSS 入口

app 配置全在 CSS 入口文件(`index.css`),无 `teacss.config.ts`:

```css
@preset "@teacss/preset-standard";       /* 选 preset(必须显式声明,无隐含默认) */
@source "./src/**/*.{ts,tsx}";           /* 扫描内容(! 前缀排除) */
@custom { --color-brand-500: #7c3aed; }  /* 主题,见下 */
@recipe btn { @apply p:4 rounded:md; }   /* 具名复用 → .btn{} */
@teacss;                                  /* 占位符 → 生成的工具类 */
```

入口**必须**声明至少一个 `@preset` —— 没有隐含默认。缺 `@preset` 时不生成任何工具类,构建/加载期会告警提示补上(`@teacss/config` 是引擎层,不依赖任何具体 preset)。

**app 不可加 rule** —— 规则 / 变体是 preset 作者的事(JS)。

## 主题与模式

主题在入口用 `@custom {}` 定义 —— 原生 CSS 自定义属性,变量名即 token 名,与 preset 默认 theme 深合并:

```css
@custom {
  --color-brand-500: #7c3aed;   /* 新增/覆盖调色板档(bg-color:brand-500 → var(--color-brand-500)) */
  --spacing: 0.25rem;           /* 裸前缀 = DEFAULT */
}
@custom dark { --color-slate-500: #94a3b8; }   /* 模式覆盖 → .dark(class 触发) */
```

模式覆盖发到模式选择器(`dark` / `light` → `.dark` / `.light`);OS 跟随用原生 `@media (prefers-color-scheme)`。token 编译成 `:root` 下带命名空间的 CSS 变量,随选择器自动切换。

## 具名复用(@recipe)

`@recipe name { @apply tokens }` 编译成同名 class,输出到 `shortcuts` 层,**按需生成**(`name` 出现在扫描内容里才发):

```css
@recipe btn { @apply inline-flex align-items:center p:4 rounded:md; }
```

→ `.btn { … }`。动态(正则 + 函数)复用已删除。

## `@apply` —— 在任意 `.css` 里就地组合

在**任意 `.css`** 文件的规则里写 `@apply <tokens>;`,这些 token 解析出的声明被**就地内联**进该规则(区别于 `@recipe` —— 那是编译成一个具名 class):

```css
.btn {
  @apply inline-flex p:4 rounded:md bg-color:red-500;
  /* → display:inline-flex; padding:calc(var(--spacing)*4); border-radius:…; background-color:var(--color-red-500); */
}
```

- **带条件**:条件 token 不能落在声明上,改发**宿主作用域的兄弟规则** —— `@apply p:4@hover` → `.btn:hover{ padding:… }`,`@apply m:2@md` → `@media(min-width:1024px){ .btn{ margin:… } }`。一条 `@apply` 里普通 token 内联、条件 token 拆出。
- **同一遍**也处理 `@screen md { … }`(→ 媒体查询)、`theme('colors.red.500')`、`icon('i-…')`。
- **作用范围**:默认对**每个 `.css`** 生效(含 `.module.css`、`x.css?inline` 等 bundler 视作 CSS 的模块);不含 `@apply`/`@screen`/`theme(`/`icon(` 的文件**快速跳过**、零改动。rsbuild 可用 `apply: false` 关闭或 `apply: { test }` 收窄;vite/cli 默认开启。
- **入口先生成**(约定):`@apply` 内联只产声明,引用的 `var(--spacing)`、调色板 var 等由**入口** theme preflight 生成 —— 确保入口(带 `@teacss` 的 `index.css`)被构建,这些变量才在场。
- **CSS-in-JS 暂不支持**(无集成把 CSS-in-JS 喂给变换器)。

各构建集成(rsbuild / vite / cli;astro 经 vite)默认启用;底层用 `@teacss/directives` 变换器,与 `@teacss/postcss` 的 `@apply` 输出一致(有一致性测试兜底)。

## 层级

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-10) dynamic(-1) default(0)
```

数字越大,输出越靠后,在正常源序里优先级越高。`default` 层在最后,优先级最高;`!important` 永远最高。设 `outputToCssLayers: true` 可把输出包进原生 `@layer` 块。
