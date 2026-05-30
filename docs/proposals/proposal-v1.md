# TeaCSS v1 提案

## 状态

Draft。v1 是建立在 **v0(原子工具语言,见 `proposal-v0.md`)** 之上的**扩展层**:复用、组件、以及在 CSS 文件里使用 TeaCSS 的能力。

本文收纳:

- **Shortcuts** —— 扁平 token 复用(已从 v0 迁入)。
- **Recipes** —— 结构化组件样式(已从 v0 迁入,v1 的重点,正在讨论)。
- **`@apply` / CSS 文件内用法**(待定)。
- **自定义条件 / 变体**(待定)。

v0 只保留原子工具语言核心;以上扩展不影响 v0 能否表达全部工具类。

## Shortcuts

与 UnoCSS 一致:配置里定义,**编译成同名 class**(`.btn { …合并后的工具样式… }`),引用即类名;不引入新符号。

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

用法:`<button class="btn btn-green">`。要点(对齐 UnoCSS):

- **编译成同名 class**(非元素上展开成原子类、非内联):`btn` → `.btn { …解析后的工具样式… }`;shortcut 内含**带条件的工具**(如 `bg:blue-07@hover`)会生成附加规则 `.btn:hover { … }`。
- **构建时解析**(非运行时);输出到 `shortcuts` 层(-10);后定义优先;shortcut 可引用其他 shortcut。
- **`@cond` 作用于整个 shortcut class**(后缀写法):`btn@hover` → `.btn\@hover:hover { … }`(整条 shortcut 在该条件下),**不是**分配到每条。
- 与**分组 `{}`(v0)的区别**:`{}` 是**内联、无名、展开成单声明原子类**;Shortcut 是**命名 class、编译合并样式**(UnoCSS 式)。

## Recipes

**职责边界**:

```txt
Shortcuts = 扁平 token 复用(name → 一串 utilities)
Recipes   = 结构化组件样式(Button / Card / Tabs / Dialog …)
```

Recipe **不是** flat shortcut,也**不再**用 `data-recipe="button"` 这种源码触发。它是 **config-driven full emit**:只要配置里定义了 recipe,就完整生成其 part / variant / compoundVariants 的 CSS,**不依赖源码扫描**(React 组件的 variant 多为动态 props,如 `<Button size={size} tone={tone} />`,无法静态扫出)。

> 废弃旧模型:`data-recipe` extractor、recipe token 前缀、`parseRecipeToken`、以及 `StaticRecipe` / `DynamicRecipe` 这种 `name → class string` 的 tuple。

### 定义

```ts
defineRecipe({
  name: 'button',

  part: {                                  // 部件 → 基础样式的映射;key 即 part,无需单列
    root: 'inline-flex items-center justify-center gap:2 r:md',
    icon: 'shrink:0 size:4',
    label: 'truncate',
  },

  variant: {                               // 对象映射 → 单数
    size: {
      sm: { root: 'h:8 px:3 text:sm', icon: 'size:3' },
      md: { root: 'h:10 px:4 text:base', icon: 'size:4' },
    },
    tone: {
      primary: { root: 'bg:blue-06 c:white bg:blue-07@hover' },
      neutral: { root: 'bg:slate-03 c:slate-12 bg:slate-04@hover' },
    },
  },

  compoundVariants: [                       // 数组 → 复数
    { size: 'sm', tone: 'primary', class: { root: 'gap:1.5' } },
  ],
})
```

- **命名反映形态**:单数 = 对象映射(`part` / `variant`),复数 = 数组(`compoundVariants`)。
- **不设 `defaultVariant`**:默认值由组件自身的 prop 默认值决定(如 `function Button({ size = 'md' })`),recipe 只描述样式。
- **部件从 `part` 的 key 推断**,不单列。约定:**每个部件都要在 `part` 出现**(无基础样式写 `''`),保证推断完整、且 TS 可由 `keyof typeof part` 导出 `classPart` / 部件类型。
- `variant` / `compoundVariants` 里的部件 key 必须是 `part` 已有的部件。

### variant vs 运行时 state

**分界:这个值是不是组件当 prop 传的?**

- **设计 variant**(prop 驱动、封闭集合、要 TS 类型)→ 放 `variant` 字段。
- **运行时 state**(浏览器 / 库设的,如 hover、`data-state=open`)→ **不进字段**,在 part 的 token 里用 `@` 条件写。

```ts
part: {
  trigger: 'p:4 bg:slate-02@hover bg:slate-03@data-[state=open]',
  //                浏览器伪类        库设的 data-state(属性条件)
},
variant: {
  size: { sm: { … }, md: { … } },   // prop 驱动的设计轴
}
```

- 伪类:`@hover` `@focus` `@disabled` `@checked`;库 data-state:`@data-[state=open]` `@aria-[expanded=true]`。
- token 里的 state 编译后落到 `:where([data-scope][data-part][data-state=open])`,**与 variant 同族选择器**,无需新机制;跟随所在 stage 排序。
- 好处:`VariantProps` 只含真正的 prop,不被库状态污染。
- 你**主动传**的布尔仍是 variant(`selected: { true: { … } }`);**跨部件 / 父态驱动**(content 随 trigger 状态变)见复合组件一节。

### 复合组件 / 嵌套(Tabs)

复合组件**不需要新字段**,现有模型即可:

```ts
defineRecipe({
  name: 'tabs',
  part: {                                   // ① 多部件 = 扁平 map
    root: 'flex',
    list: 'flex gap:1',
    trigger: 'p:2 c:slate-11 c:slate-12@data-[state=active] bg:slate-03@hover',
    content: 'p:4',
  },
  variant: {
    orientation: {                          // ② 一个 variant 可跨多个 part
      horizontal: { root: 'flex-row' },
      vertical:   { root: 'flex-col', list: 'flex-col' },
    },
  },
})
```

- **多部件** → `part` 扁平 map;**一个 variant 影响多部件** → variant 值本就是 `{ part: tokens }`,可同时给 `root`/`list`…。
- **每部件自身 state** → 库(Radix/Ark)在每个 part 上设 `data-state`,在该 part 的 token 写 `@data-[state=active]`。
- **嵌套不同组件** → 各自独立 `data-scope`,靠 scope **命名空间隔离**,互不冲突。
- **组合**(Tabs.Trigger 同时是 Button)→ 一个元素只挂**一对** `data-scope/part`;组合靠 **DOM 嵌套或 className/shortcut**,不在一个元素叠两个 scope。
- **跨部件 / 父态驱动**(逃生口):content 随 trigger 状态变、且库没在 content 设状态时,在 content 的 token 用 `@[…]` 引用兄弟 `[data-part=trigger][data-state=active]`。少用。
- `recipe-extends-recipe`(跨 recipe 共享 variant)留作以后,v1 不做。

### 响应式 variant

**不做**:variant 值不随断点切;响应式放 **token 内的 `@md`**,或在**组件层条件切 prop**。

```ts
part: { root: 'p:2 p:4@md text:sm text:base@md' }   // 响应式在 token 内
variant: { size: { sm: { … }, md: { … } } }          // variant 是单值,不随断点切
```

理由:响应式 variant(Panda 式 `size={{base:'sm',md:'lg'}}`)要为"每断点 × 每 variant"各发一遍规则 → **CSS 组合爆炸**,且需运行时把响应式值编码进 `data-*`;而逐属性响应式 token 已能覆盖。真要按断点切 size,在组件层 `size={isWide ? 'lg' : 'sm'}`。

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

recipe 输出进 **`recipes` 层(-5)**,低于工具类的 `default` 层;再用 `:where()` 把特异性降到 0 —— **双保险确保 className/utility 能覆盖 recipe 默认值**。

**三段 selector**(每个 part 一组):

```css
/* base —— part 基础样式 */
:where([data-scope="button"][data-part="root"]) { … }
/* variant —— 加单个 data-* */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }
/* compound —— 加多个 data-*(全部命中才生效) */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … }
```

**排序(覆盖靠源序)**:所有 recipe 规则都裹 `:where()`,**特异性恒为 0**,故谁覆盖谁只看源序。发射顺序固定:

```txt
base  →  variant  →  compoundVariants
(早)                         (晚 → 胜)
```

得到 **compound > variant > base**;同组 variant(`sm`/`md`)data 值互斥不同时命中;跨组(`size`+`tone`)都命中时按**配置里 variant 的声明顺序**发射、后者胜。`NormalizedRecipeBlock.sort` 编码此顺序。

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

## 待定(继续讨论)

- **`@apply` / CSS 文件内用法**:在 `.css` / CSS-in-JS 里组合 token。
- **自定义条件 / 变体**:用户定义 `@xxx`(类似 Tailwind `@custom-variant`)。
