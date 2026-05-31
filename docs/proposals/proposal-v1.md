# TeaCSS v1 提案

## 状态

Draft。v1 是 **v0(原子工具语言,见 `proposal-v0.md`)** 之上的扩展层。

**本文已定**:

- **Shortcuts** —— 扁平 token 复用(编译成同名 class,对齐 UnoCSS)。
- **Recipes** —— 结构化组件样式(config-driven;**默认组件级按需**,无信号源时回退全量,可关闭)。

**不在 v1 范围**:Recipes 的 React 运行时 helper(props → `data-*`)与 `VariantProps` 类型生成。v1 只定义 **CSS 产出 + DOM 数据属性契约**;运行时另议。

**待定**:`@apply` / CSS 文件内用法;自定义条件 / 变体(`@custom-variant`)。

> v0 只保留原子工具语言核心;以上扩展不影响 v0 表达全部工具类。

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

要点(对齐 UnoCSS):

- **编译成同名 class**(非元素上展开成原子类、非内联):`btn` → `.btn { … }`;含**带条件的工具**(如 `bg:blue-07@hover`)会生成附加规则 `.btn:hover { … }`。
- **构建时解析**;输出到 `shortcuts` 层(-10);后定义优先;可引用其他 shortcut。
- **`@cond` 作用于整个 shortcut class**:`btn@hover` → `.btn\@hover:hover { … }`,**不是**分配到每条。
- 与 **v0 分组 `{}`** 的区别:`{}` 是**内联、无名、展开成单声明原子类**;Shortcut 是**命名 class、编译合并样式**。

## Recipes

### 职责边界

```txt
Shortcuts = 扁平 token 复用(name → 一串 utilities)
Recipes   = 结构化组件样式(Button / Card / Tabs / Dialog …)
```

Recipe 是 **config-driven**:配置里定义了 recipe,其 `part` / `variant` / `compoundVariants` 的 CSS **完整成组生成**——一个 recipe 一旦被产出,就输出它的全部 variant,**绝不按 variant 值裁剪**(React 的 variant 多为动态 props,如 `<Button size={size} tone={tone} />`,静态扫不到具体值,裁了会在运行时切 prop 时缺样式)。

**默认组件级按需。** 因为**「整个组件用没用到」是静态可判定的**(不同于 variant 值),v1 **默认**按组件裁剪:只有判定为「被使用」的 recipe 才产出(仍是全 variant 成组产出)。粒度严格限定在**组件级**,不下探到 variant 级。**安全回退**:当配置里没有任何可用的「使用」信号源时(纯引擎、未接集成层),不裁剪、退回全量——「拿不准 = 产出」,避免误删导致漏样式;因此默认按需在裸引擎下等价于 full-emit,接上集成层后自动开始裁剪、升级无感。可经 `recipesOnDemand: false` 关闭。详见 §按需构建。

> 废弃旧模型:`data-recipe` extractor、recipe token 前缀、`parseRecipeToken`、以及 `StaticRecipe` / `DynamicRecipe`(`name → class string`)。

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
    size: {                                // 跨多 part → 对象
      sm: { root: 'h:8 px:3 text:sm', icon: 'size:3' },
      md: { root: 'h:10 px:4 text:base', icon: 'size:4' },
    },
    tone: {                                // 只动 root → 字符串(= { root })
      primary: 'bg:blue-06 c:white bg:blue-07@hover',
      neutral: 'bg:slate-03 c:slate-12 bg:slate-04@hover',
    },
  },

  compoundVariants: [                       // { when 匹配, then 样式 }
    { when: { size: 'sm', tone: 'primary' }, then: 'gap:1.5' },   // 字符串 = { root }
  ],
})
```

单 part recipe 可整体免 part 键:

```ts
defineRecipe({
  name: 'badge',
  part: 'inline-flex px:2 r:full text:xs',                  // 字符串 = { root }
  variant: { tone: { red: 'bg:red-03 c:red-11', green: 'bg:green-03 c:green-11' } },
})
```

- **字符串简写**:凡需"`{ part: tokens }` 映射"处(`part` base、`variant` 取值、compound `then`),**裸字符串 = `{ root: <string> }`**(`root` 为主部件)。只动 root 时免写 `root:`;单 part recipe 整体免 part 键。
- **命名反映形态**:单数 = 对象映射(`part` / `variant`),复数 = 数组(`compoundVariants`)。
- **不设 `defaultVariant`**:默认值由组件自身的 prop 默认值决定(`function Button({ size = 'md' })`),recipe 只描述样式。
- **部件从 `part` 的 key 推断**,不单列;每个部件都要在 `part` 出现(无基础样式写 `''`),便于 TS 由 `keyof typeof part` 导出部件类型。
- **`compoundVariants` 每项 = `{ when: 匹配, then: { part: tokens } }`**(读作"when…then…"):`when` 的键是 variant 组名、`then` 的键是 part。匹配与样式分开,无 `class` 保留键之争。
- `variant` 取值与 `then` 里的部件 key 必须是 `part` 已有的部件。
- **variant 组名编译成 `data-<name>`,禁用 `scope` / `part` / `state`**(会与结构属性 `data-scope`/`data-part` 及库的运行时 `data-state` 撞名)。

### CSS 产出:selector 与排序

每个 part 一组,**三段 selector** = `data-scope` + `data-part` + `data-*`,全裹 `:where()`(特异性归 0):

```css
/* base —— part 基础样式 */
:where([data-scope="button"][data-part="root"]) { … }
/* variant —— 加单个 data-* */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }
/* compound —— 加多个 data-*(全部命中才生效) */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … }
```

- **覆盖契约**:recipe 规则裹 `:where()`(**特异性 0**),其默认值**让位于任何 class**(utility / shortcut / 用户 `className` 都能盖过)。覆盖**主要由特异性保证**(任何 class > `:where` 的 0)。
- **层级**:recipe 进 `recipes` 层(-5,低于 `default`);该层序仅在开启原生 `@layer`(`outputToCssLayers`)时额外生效——否则以特异性为准(见上)。
- **排序(覆盖靠源序)**:都裹 `:where()`、特异性恒 0,故只看源序。发射顺序固定 **base → variant → compoundVariants**,得 **compound > variant > base**。同组 variant(`sm`/`md`)data 值互斥不同时命中;跨组(`size`+`tone`)都命中时按配置声明序、后者胜。

### variant vs 运行时 state

**分界:这个值是不是组件当 prop 传的?**

- **设计 variant**(prop 驱动、封闭集合、要类型)→ 放 `variant` 字段。
- **运行时 state**(浏览器 / 库设的,如 hover、`data-state=open`)→ **不进字段**,在 part 的 token 里用 `@` 条件写。

```ts
part: {
  trigger: 'p:4 bg:slate-02@hover bg:slate-03@data-[state=open]',
  //                浏览器伪类        库设的 data-state(属性条件)
},
variant: { size: { sm: { … }, md: { … } } }   // prop 驱动的设计轴
```

- 伪类 `@hover` `@focus` `@disabled` `@checked`;库 data-state `@data-[state=open]` `@aria-[expanded=true]`。
- token 里的 state 编译后落到 `:where([data-scope][data-part][data-state=open])`,**与 variant 同族选择器**,跟随所在 stage 排序。
- 好处:`VariantProps` 只含真正的 prop,不被库状态污染。
- 你**主动传**的布尔仍是 variant(`selected: { true: { … } }`);跨部件 / 父态驱动见下。

### 复合组件 / 嵌套(Tabs)

复合组件**不需要新字段**:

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

- **多部件** → `part` 扁平 map;**一个 variant 影响多部件** → variant 值是 `{ part: tokens }`,可同时给 `root`/`list`…。
- **每部件自身 state** → 库在每个 part 上设 `data-state`,在该 part 的 token 写 `@data-[state=active]`。
- **嵌套不同组件** → 各自独立 `data-scope`,靠 scope **命名空间隔离**。
- **组合**(Tabs.Trigger 同时是 Button)→ 一个元素只挂**一对** `data-scope/part`;组合靠 **DOM 嵌套或 className/shortcut**。
- **跨部件 / 父态驱动**(逃生口):在某 part 的 token 用 `@[…]` 引用兄弟 `[data-part=trigger][data-state=active]`。少用。
- `recipe-extends-recipe`(跨 recipe 共享 variant)留作以后。

### 响应式 variant

**不做**:variant 值不随断点切;响应式放 **token 内的 `@md`**,或在组件层条件切 prop。

```ts
part: { root: 'p:2 p:4@md text:sm text:base@md' }   // 响应式在 token 内
variant: { size: { sm: { … }, md: { … } } }          // variant 是单值
```

理由:响应式 variant(Panda 式 `size={{base:'sm',md:'lg'}}`)要为"每断点 × 每 variant"各发一遍规则 → **CSS 组合爆炸**,且需运行时把响应式值编码进 `data-*`;逐属性响应式 token 已能覆盖。

### 按需构建(组件级裁剪)

**目标**:组件库 / 设计系统里 recipe 可能有几十上百个,而某个应用只用其中一部分。引入了 `Button` 就构建 button recipe;没引入就不构建——按「组件是否被使用」裁剪产出。

**核心区分:组件级可裁,variant 级不可裁。**

- ✅ **组件级**(用没用 `Button`)——**静态可判定**:`import { Button }`、JSX `<Button>`、或 DOM 上的 `data-scope="button"` 都是源码里能扫到的确定信号。
- ❌ **variant 级**(用没用 `size=sm`)——**动态不可判定**:variant 多为运行时 props,静态扫不到具体值;裁了会在切 prop 时缺样式。

因此裁剪**只在组件级生效**:一个 recipe 一旦判定「被使用」,就**全 variant 成组产出**(与 full-emit 一致);判定「未使用」则整个 recipe 跳过。**绝不下探到 variant 级。**

**形态(默认开启,可关闭):**

- 全局开关 `recipesOnDemand: true`(默认,按需)/ `false`(退回全量)。**不提供 per-recipe 开关**:裁切是组件级 all-or-nothing,单个 recipe 要么被用而全量产出、要么未用而整体跳过,没有「半裁」可调;需让某个 critical / above-the-fold 组件无条件产出时,用下方「强制包含」逃生口即可(同一能力,不重复造开关)。
- **无信号源时的回退(关键安全语义)**:按需只在「有可用使用信号」时真正裁剪;若配置中没有任何使用信号源(未接 `data-scope` extractor / import 图),则视为「全部拿不准」→ 全量产出。这保证「默认按需」永不因缺信号而漏样式。
- **判定信号**(满足其一即视为「被使用」):
  1. 源码扫描集合中出现该 recipe 的 `data-scope="<name>"`(复用 §消费契约的既有 DOM 约定,无需新语法);
  2. 显式声明(safelist 式「强制包含」逃生口,应对扫不到的动态场景);
  3. 打包器 import 图(集成层增强:`import { Button }` → 标记 button 被使用)。最准、最自动,但**依赖集成层**。
- **安全网**:必须提供「强制包含某 recipe」的逃生口,避免误裁导致漏样式;判定保守——**拿不准时倾向产出**(漏构建比多构建更糟)。

**边界**:可靠的「组件被使用」信号源(扫 `data-scope` 的 extractor、或接打包器 import 图)主要落在**集成层**(`@teacss/postcss` / Vite 等),与 v1「运行时 / 集成另议」一致。引擎侧只需在 emit 时按上述信号决定「产出 / 跳过」整个 recipe;信号源的成熟度决定该特性的可用时机。

### 消费契约:DOM 与命名

recipe 编译出的 CSS 靠这套 data 属性命中;**生成 `data-*` 的运行时 helper 不在 v1 范围**。

```tsx
<button
  data-scope="button"
  data-part="root"
  data-size={size}
  data-tone={tone}
  className={cn(classPart?.root, className)}   // 用户覆盖:className(root)+ classPart(每部件)
>
  <span data-scope="button" data-part="icon"  className={classPart?.icon} />
  <span data-scope="button" data-part="label" className={classPart?.label} />
</button>
```

```txt
data-scope = 组件范围(button / card / tabs)
data-part  = 组件部件(root / icon / label / trigger / content)
data-*     = variant 或 state(data-size / data-tone / data-state)
```

### 内部表示

每个 (recipe, part, stage[, attrs]) 归一化成一个 block,再编译成上面的 selector:

```ts
type RecipeStage = 'base' | 'variant' | 'compound'

type NormalizedRecipeBlock = {
  recipe: string
  part: string
  stage: RecipeStage
  attrs?: Record<string, string | boolean>   // 命中所需的 data-*
  tokens: string | ExpansionValue[]
  sort: number                               // base < variant < compound
  layer: string
}
```

## 待定(继续讨论)

- **`@apply` / CSS 文件内用法**:在 `.css` / CSS-in-JS 里组合 token。
- **自定义条件 / 变体**:用户定义 `@xxx`(类似 Tailwind `@custom-variant`)。
- **Recipes 运行时**:`defineRecipe` → props→`data-*` 的 helper + `VariantProps` 类型(v1 已定 CSS/契约,运行时另议)。
