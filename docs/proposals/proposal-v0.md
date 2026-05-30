# TeaCSS v0 提案

## 状态

Draft。本文**只记录已确认的规则**;讨论中尚未定的想法不写入。

## 核心

一个 class token = **一条声明 + 若干尾随修饰**。

- 声明永远是 `property:value` —— **`:` 只做属性/值分隔这一件事**。
- 修饰沿固定顺序尾随,各用专属符号,职责互不重叠:
  **important(`!`)→ 目标(哪个元素)→ 伪元素(哪个盒子)→ 条件(什么情况)**。
- 另有跨声明能力:**分组 `{}`**(局部 DRY)、**Shortcuts**(扁平 token 复用)、**Recipes**(结构化组件样式)。

## Token 形态

```txt
property:value[!][target][::pseudo](@cond)*
```

- `target` = `>sel` | `_sel` | `+sel` | `~sel`(可接 `*` 通配)。
- 一个 token 可尾随**多个** `@cond`;从左到右 **"主体 → 修饰"**;`[]` 为可选槽,均不嵌套;**token 内无空格**。

```txt
bg:red
bg:red!
w:calc(100%-1rem)
bg:red>li
p:2_*
c:var(--brand)@dark
bg:red@hover@md@dark
bg:red@hover@!disabled
bg:red!>li::after@hover@md
bg:red@[&.is-dragging]@md
```

> **选择器生成**:token 整体作为 class 名,生成 CSS 时**转义其中的特殊字符**(`:` `@` `/` `[` `]` `!` `.` 等),如 `bg:red` → `.bg\:red`、`p:4@hover` → `.p\:4\@hover:hover`。条件 / 伪元素再追加真实选择器(`@hover` → `…:hover`、`::after` → `…::after`)。引擎自动处理。

## 结构规则

1. **声明 `property:value`。** 按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内的 `:` 不算),左属性、右值。value 可直接写 CSS 函数值(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。

2. **`!important` —— 紧跟 value 的后缀 `!`。** 例:`bg:red!`、`bg:red!>li`。与条件 NOT 靠位置区分:**value 后 `!` = important,条件前 `!`(`@` 后)= NOT**。

3. **目标轴 —— 改"作用到哪个元素"。** 紧跟 `value[!]`:
   - `>` 子、`_` 后代、`+` 相邻兄弟、`~` 后续兄弟;`>*` 所有子、`_*` 所有后代;复杂目标进 `[]`。例:`bg:red>li`、`p:2_*`、`c:gray>[li.active]`。
   - **value↔target 边界**:value 延伸到**第一个 depth-0 修饰符**(`!` / 组合符 `> _ + ~` / `::` / `@`)为止;`()` `[]` 内(depth>0)字符不计。故 `c:red>li`(value=`red`,子=`li`)、`c:red_p`(value=`red`,后代=`p`)、`w:calc(100%+1rem)`(`+` 在 `()` 内属 value)、`c:var(--a_b)`(`_` 在 `()` 内)。
   - **推论:value 在 depth-0 永不含 `> _ + ~`**(遇到即进目标轴)。值里要字面用这些字符,放进原文区:`var(--a_b)`、`calc(…)`,或 `[]`(字面下划线写 `\_`,如 `[fade\_in]`);ident 也建议用 kebab(`fade-in`)。
   - 目标**位移主体**:其后的 `@cond` 作用在目标上;跨元素(父态 → 子)用 `@group-*` / `@peer-*`。

4. **伪元素 `::pseudo` —— 改"哪个生成盒子"。** 例:`bg:red::after`。`::` 是独立词元,不与单冒号冲突;每个 token 至多一个伪元素。

5. **条件 `@cond` —— 改"什么情况下生效"。**
   - 一个 token 可尾随**多个** `@cond`,**恒为 AND**(全部成立才生效),顺序无关:`@hover@md@dark`。
   - 条件前缀 `!` = NOT(`@!disabled`、`@hover@!disabled`)。**不提供 OR**,"或"拆成多个 token。
   - **`&` 不再作为条件连接符**;`&` 仅在 `[]` 任意选择器内表示 CSS 当前元素。**`@[&…]` 是自我限定条件**(`&` = 当前元素,主体不变,如 `@[&.is-dragging]`);**换目标到子 / 后代请用目标轴**(`>[…]` / `_[…]`),二者勿混。
   - 任意 at-rule **直接写** `@media(...)` / `@supports(...)`(`()` 内为原文查询,读起来即 CSS;不用 `[]` 或 `at-`)。容器查询只用 `@container-*` 前缀(下条),不提供 `@container(...)`。
   - **视口断点(mobile-first)**:`@sm`…`@2xl` = min-width ≥;`@max-sm`…`@max-2xl` = max-width <;区间叠两个条件 `@sm@max-lg`;任意值 `@min-[600px]` / `@max-[600px]`。不使用 `<` / `>`。
   - **容器查询**:加 `container-` 前缀,与视口同构 —— `@container-sm`、`@container-max-sm`、`@container-min-[475px]`,命名容器复用 `/label`(`@container-sm/sidebar`)。**裸 `@sm` = 视口,`@container-*` = 容器**。建立容器用普通声明(`container-type:inline-size`、`container-name:sidebar`);容器尺寸 token 由 preset 定义。
   - 层级由引擎规范化:媒体类 → `@media`,伪类 / 关系 → 选择器。

6. **原文区 `()` 与 `[]` —— 内部按字面,不参与符号解析。**
   - 操作符只在**原文区之外(depth 0)**生效。
   - `()` = CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 运算符空格由引擎补全。
   - `[]` = 任意值 / 任意选择器:**`_` 表空格**、`\_` 表字面下划线(`border:[1px_solid_red]`、`m:[1rem_2rem]`);如 `content:[""]`、`@has-[.active]`。**不使用 `|` 表空格**(避免与 OR 心智、CSS selector namespace、未来扩展冲突)。
   - 值里需**字面的操作符字符**(`@` `&` `!` `::` `/` 等)时,用 `[]` 包裹。

7. **分组 `{decl;decl;…}` —— 局部 DRY,纯展开。**
   - `{}` 内多条声明用 `;` 分隔,每条是 `property:value[!]`。
   - `}` 之后的目标 / `::pseudo` / `@cond` **分配给组内每条声明**。
   - 生成前展开成单声明原子类,`{}` 自身不产 CSS。例:`{bg:red;c:white;p:4}@hover` = `bg:red@hover c:white@hover p:4@hover`。

## 条件词汇

条件名**沿用 Tailwind 变体名**,前缀改 `@`、多条件**重复 `@`**、否定用前缀 `!`(对应 Tailwind 的 `not-*`)。

| 类别 | 示例 |
| --- | --- |
| 伪类·交互 | `@hover` `@focus` `@focus-visible` `@active` `@visited` `@target` |
| 伪类·结构 | `@first` `@last` `@only` `@odd` `@even` `@first-of-type` `@empty` |
| 伪类·参数 | `@nth-[2n+1]` `@nth-of-type-[…]` |
| 伪类·表单 | `@checked` `@disabled` `@enabled` `@required` `@valid` `@invalid` `@in-range` `@read-only` `@indeterminate` |
| 状态 | `@open` `@inert` |
| 关系 group | `@group-hover` `@group-hover/card` `@group-has-[…]` `@group-aria-[…]` |
| 关系 peer | `@peer-checked` `@peer-checked/field` `@peer-has-[…]` |
| 隐式父态 | `@in-focus` `@in-[…]` |
| has | `@has-[.active]` |
| 属性 | `@aria-checked` `@aria-[…]` `@data-active` `@data-[size=large]` |
| 方向 | `@rtl` `@ltr` |
| 媒体·特性 | `@dark` `@light` `@motion-reduce` `@contrast-more` `@forced-colors` `@pointer-coarse` `@portrait` `@print` `@starting` |
| at-rule | 直接写 `@media(...)`、`@supports(...)`(`()` 内为原文查询,读起来即 CSS;容器查询用 `@container-*`,不用 `@container(...)`) |
| 任意选择器 | `@[&.is-dragging]` —— `&` = 当前元素,**自我限定条件**(主体不变);**换目标**到子 / 后代请用目标轴 `>[…]` / `_[…]`,勿混 |

**不走 `@` 平移的例外**:

- **伪元素** → `::`(规则 4),不写 `@before`。
- **`not-*`** → 条件前缀 `!`(`@!disabled`),不另造。
- **`*` / `**`(子 / 后代)** → 目标轴 `>*` / `_*`(规则 3),属定位而非条件。
- **容器查询** → `@container-*` 前缀(规则 5),区分于视口的裸 `@sm`。

## 值

1. **数值默认用原值;scale 由 rule 启用。** 默认 `value` 原样输出,**不自动补单位**(`w:50` → `width:50`)。若属性 rule 启用 scale,则 `4` = `1rem`(1 步 = `0.25rem`,`n` → `n × 0.25rem`),如 `p:4` → `padding:1rem`、`m:2` → `0.5rem`;需要 scale 的属性(如 `w`)在其 rule 里声明。

2. **调色板颜色必须带色阶 `01`–`12`(两位零填充)。** 只提供 `red` / `blue` / `slate` 这类**具名色**(各 12 档),**不内置语义色**(`primary`/`surface` 等由使用者自行用 shortcut 或变量组织)。`bg:red-06`、`c:slate-12` → 查调色板(`var(--color-red-06)`)。**不带色阶的裸名 = CSS 原始值**(即值规则 1):`c:red` → `color:red`、`currentColor`、`transparent`、`#fff` 原样输出。任意自定义 CSS 变量经 `$` 逐字引用(`c:$color-card`,见规则 5)。

3. **`/`:颜色后表透明度,其余原样。** 颜色后 `/`(0–100)= 透明度(`bg:red-06/50` = 50% 不透明度);其他位置 `/` **原样保留为 CSS 字面**(`aspect:16/9` → `aspect-ratio:16/9`、`grid-row:1/3`、字体简写 `16px/1.5`),**不做分数解释**。值侧 `/` 与条件侧关系 label 的 `/` 靠 `@` 边界区分。

4. **负值写在值里:`m:-4`**(= `margin:-1rem`)。负号属于值;**不支持** `-m:4`(属性侧不带符号),与 `property:value` 分离一致。

5. **主题变量用 `$`(逐字引用 / 定义,靠位置区分)。**
   - **值侧 = 逐字引用**(写变量**全名**):`m:$gap` → `margin:var(--gap)`、`c:$color-card-red` → `color:var(--color-card-red)`。`$` **不做命名空间映射**;要用调色板色走短写 `bg:red-06`(规则 2),两条路径独立。
   - **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`;可带条件,如 `$size:2.5rem@dark`(暗色下定义该变量)。
   - 组合模式条件即得"该模式下的变量值":`m:$gap@dark`(暗)、`m:$gap@light`(亮)。CSS 变量按模式级联,各模式作用域内 `$gap` 自动解析为该模式的值;不带模式则跟随当前模式。

6. **多值只能走 `[]`,没有裸多值。** 多值 shorthand 用 `[]` + `_`(原文区):`m:[1rem_2rem]`、`border:[1px_solid_red]`;**不支持裸多值**(`m:4 8` / `m:4|8`)。`[]` 内按原文,scale 不生效,需写明单位。

## 主题 / Theme

在 `teacss.config.ts` 的 `theme` 里定义设计 token(TS 对象),rules 通过 `ctx.theme` 读取。

```ts
defineConfig({
  theme: {
    colors: {                                    // 具名色(red/blue/slate…),每色含 01–12 色阶;不内置语义色
      red:   { '01': '…', /* … */ '12': '…' },
      blue:  { '01': '…', /* … */ '12': '…' },
      slate: { '01': '…', /* … */ '12': '…' },
    },
    spacing: '0.25rem',                          // 单基数:n × spacing(4 = 1rem)
    breakpoints: { sm: '40rem', md: '48rem', lg: '64rem', xl: '80rem', '2xl': '96rem' },
    containers: { sm: '24rem', md: '28rem' },    // 容器独立尺度
    radius: { sm: '…', md: '…' }, font: { sans: '…', mono: '…' }, shadow: { md: '…' },
  },
  modes: {                                       // 非默认模式覆盖:同样带 01–12 色阶
    dark: { colors: { slate: { '01': '…', /* … */ '12': '…' } } },
  },
  modeTrigger: 'media',   // 'media' | 'class'
  defaultMode: 'light',   // 默认模式 = theme.colors,无需在 modes 里重复
})
```

要点:

- **token = CSS 变量**(Tailwind v4 式):每个 token 编译成命名空间 CSS 变量(`--color-red-06`、`--spacing`、`--radius-md`、`--breakpoint-sm` …),由属性 rule 驱动工具(`bg:red-06` → `var(--color-red-06)`)。**`$` 为逐字引用**(写变量全名,如 `$color-red-06` → `var(--color-red-06)`、`$gap` → `var(--gap)`);它与调色板短写 `name-NN` 是两条独立路径,不互相映射。
- **合并默认,所有类别一致**:`theme` 与默认主题**深合并**(含 breakpoints,不像 UnoCSS 给它开特例);整类替换用显式重置(`{ $reset: true, … }`)。
- **模式(Master 式)**:`theme.colors` 是**默认模式(`defaultMode`)的色板**;`modes` 只声明**非默认模式**的颜色覆盖(如 `dark`,**同样带色阶 01–12**),默认模式不必在 `modes` 里重复。编译成 `:root` + `@media (prefers-color-scheme)` / `.类名` 覆盖对应 CSS 变量;`modeTrigger: 'media' | 'class'` 控制触发。模式感知 `$var` / 颜色因此随模式自动切换。
- **scale**:`spacing` 单基数派生间距(`4 = 1rem`);颜色色阶 `01`–`12`。

## Shortcuts

与 UnoCSS 一致:配置里定义、**构建时展开**、引用即类名;不引入新符号。

**静态**(名称 → 工具串):

```ts
shortcuts: {
  btn: 'inline-flex items-center p:4 r:md',
  'btn-green': 'c:white bg:green-06',
}
```

**动态**(`[RegExp, fn]`,同动态 rule):

```ts
shortcuts: [
  { btn: 'inline-flex items-center p:4 r:md' },
  [/^btn-(.*)$/, ([, c]) => `bg:${c}-04 c:${c}-12 p:2 r:md`],
]
```

用法:`<button class="btn btn-green">`。要点:

- 构建时展开,非运行时;输出到 `shortcuts` 层。
- 后定义优先级更高;shortcut 可引用其他 shortcut。
- **条件 / 目标作用于整个 shortcut**(后缀写法):`btn@hover`、`btn@dark`、`btn>li` —— 修饰分配到展开后的每条(同分组语义)。

## Recipes

**职责边界**:

```txt
Shortcuts = 扁平 token 复用(name → 一串 utilities)
Recipes   = 结构化组件样式(Button / Card / Tabs / Dialog …)
```

Recipe **不是** flat shortcut,也**不再**用 `data-recipe="button"` 这种源码触发。它是 **config-driven full emit**:只要配置里定义了 recipe,就完整生成其 base / variants / compoundVariants 的 CSS,**不依赖源码扫描**(React 组件的 variant 多为动态 props,如 `<Button size={size} tone={tone} />`,无法静态扫出)。

> 废弃旧模型:`data-recipe` extractor、recipe token 前缀、`parseRecipeToken`、以及 `StaticRecipe` / `DynamicRecipe` 这种 `name → class string` 的 tuple。

### 定义

```ts
defineRecipe({
  name: 'button',
  parts: ['root', 'icon', 'label'],

  base: {
    root: 'inline-flex items-center justify-center gap:2 r:md',
    icon: 'shrink:0 size:4',
    label: 'truncate',
  },

  variants: {
    size: {
      sm: { root: 'h:8 px:3 text:sm', icon: 'size:3' },
      md: { root: 'h:10 px:4 text:base', icon: 'size:4' },
    },
    tone: {
      primary: { root: 'bg:blue-06 c:white bg:blue-07@hover' },
      neutral: { root: 'bg:slate-03 c:slate-12 bg:slate-04@hover' },
    },
  },

  compoundVariants: [
    { size: 'sm', tone: 'primary', class: { root: 'gap:1.5' } },
  ],

  defaultVariants: { size: 'md', tone: 'primary' },
})
```

### 内部归一化(normalize 成 block)

```ts
type RecipeStage = 'base' | 'variant' | 'compound'

type NormalizedRecipeBlock = {
  recipe: string
  part: string
  stage: RecipeStage
  attrs?: Record<string, string | boolean>
  tokens: string | ExpansionValue[]
  sort: number
  layer: string
}
```

### Selector:`data-scope` + `data-part` + `data-variant`

```txt
Recipe selector = data-scope + data-part + data-variant
User override   = className + classPart
```

recipe 输出进 **`recipes` 层(-5)**,低于工具类的 `default` 层;再用 `:where()` 把特异性降到 0 —— **双保险确保 className/utility 能覆盖 recipe 默认值**:

```css
:where([data-scope="button"][data-part="root"]) {}
:where([data-scope="button"][data-part="root"][data-size="md"]) {}
:where([data-scope="button"][data-part="root"][data-tone="primary"]) {}
```

React DOM 结构:

```tsx
<button
  data-scope="button"
  data-part="root"
  data-size={size}
  data-tone={tone}
  className={cn(classPart?.root, className)}
>
  <span data-scope="button" data-part="icon" className={classPart?.icon} />
  <span data-scope="button" data-part="label" className={classPart?.label} />
</button>
```

命名含义:

```txt
data-scope = 组件范围(button / card / tabs)
data-part  = 组件部件(root / icon / label / trigger / content)
data-*     = variant 或 state(data-size / data-tone / data-state)
```

## Rules

规则定义"token → CSS",**与 UnoCSS 对齐**(matcher 用 TeaCSS 语法):

```ts
rules: [
  // 静态:token → CSS
  ['flex', { display: 'flex' }],
  // 动态:正则 + 函数(match, ctx)
  [/^p:(.+)$/, ([, v], { theme }) => ({ padding: theme.scale(v) })],
]
```

- 函数收到 `[match, ctx]`,`ctx` 含 `theme` 等;CSS 属性用连字符写法(`font-weight`)。
- 后定义的 rule 优先级更高;相同 CSS body 的 token 自动合并;动态规则组内按字母序排。
- **别名(`p`/`bg`)、是否启用 scale、调色板映射、断点 token 等都在 rule / preset 里定义**,不属于本文语法。

## 层级与覆盖

默认层级顺序(数字越大越靠后输出、优先级越高):

```ts
layers: {
  imports: -200,     // @import
  properties: -150,  // @property
  preflights: -100,  // reset / base
  shortcuts: -10,
  recipes: -5,
  dynamic: -1,       // 动态 rule
  default: 0,        // 静态 / 默认工具
}
```

- 输出按 layer order 升序;覆盖优先级:**default > dynamic > recipes > shortcuts > preflights**。
- 因此**工具类(`default`)能覆盖 recipe(`recipes`)默认值**;recipe 另用 `:where()` 把特异性降到 0,双保险。
- 同层内:覆盖靠源序 + 排序(更靠后者胜);`!`(important)最高优先。
- 可选输出为原生 CSS `@layer`(`outputToCssLayers`)。

## 符号职责

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `!` | value 后缀 = `!important`;条件前缀 = NOT |
| `> _ + ~` | 目标轴(子 / 后代 / 相邻兄弟 / 后续兄弟);`*` 通配 |
| `::` | 伪元素(目标盒子) |
| `@` | 条件标记(多条件重复 `@`,恒 AND) |
| `&` | 仅 `[]` 内 = CSS 当前元素选择器(非 TeaCSS 操作符) |
| `$` | 主题变量:值侧 = 引用 `var(--name)`;属性侧 = 定义 `--name` |
| `/` | 颜色后 = 透明度(0–100);其余 = CSS 字面(原值) |
| `{ ; }` | 多声明分组(`;` 分隔,尾随修饰分配到每条) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值 · 选择器) |
