# TeaCSS v0 — 已实现功能总览

## 状态

**Implemented.** 本文是当前版本(v0)已实现功能的单一记录,取代原先按版本拆分的 v00–v09 提案与 `docs/specs/` 全部内容(git 历史仍保留)。文末 [§未来 / 未实现](#未来--未实现) 列出尚未落地的方向。

分四层:**① 原子语言核心 · ② 复用与组件层(Shortcuts / Recipes) · ③ 文档画廊 · ④ 编辑器智能 · ⑤ 测试与验证**。

---

# 一、原子语言核心

## 核心

一个 class token = **一条声明 + `!` + 一串 `@`**。

- 声明是 `property:value`,或无 `:` 的**裸关键字**(值-only,如 `flex`、`items-center`)—— `:` 只做属性/值分隔这一件事。
- **`@` 统管所有"相对 `&`(带类元素)的选择器 / 条件"** —— 伪类、伪元素、目标(子/后代/兄弟)、关系、媒体、任意选择器,全是同一回事;可叠多个,恒 AND,**最右元素被样式**。
- 跨声明能力:**分组 `{}`**(局部 DRY)。复用 / 组件层(**Shortcuts**、**Recipes**)见第二部分。

## Token 形态

```txt
(property:value | keyword)[!](@cond)*
```

- **声明两种形态**:`property:value`(如 `p:4`)或**裸关键字**(无 `:`、值-only,由静态 rule 解析,如 `flex`、`items-center`、`truncate`)。
- 从左到右 **"主体 → 修饰"**;一个 token 可尾随**多个** `@cond`;**token 内无空格**,`[]` `()` 不嵌套。

```txt
flex
items-center
bg:red
bg:red!
w:calc(100%-1rem)
hidden@max-sm
bg:red@hover
bg:red@::after
bg:red@>li:hover
bg:red@.is-dragging@md
content:[""]@>li::after
```

> **选择器生成**:token 整体作为 class 名,生成 CSS 时**转义特殊字符**(`:` `@` `/` `[` `]` `!` `.` 等),如 `bg:red` → `.bg\:red`;`@` 段再拼真实选择器(`@hover` → `…:hover`、`@::after` → `…::after`、`@>li` → `… > li`)。引擎自动处理。

## 结构规则

1. **声明 = `property:value` 或裸关键字。**
   - 含 depth-0 `:` 时按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内的 `:` 不算),左属性、右值;value 延伸到**第一个 depth-0 的 `!` 或 `@`** 为止。value 可直接写 CSS 函数值(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。
   - **不含 depth-0 `:` 的 token = 裸关键字**(值-only,由静态 rule 解析:`flex` → `display:flex`、`items-center`),同样可挂 `!` 与 `@cond`(`flex@md`、`hidden@max-sm`)。
   - 一个 token(`property:value` 或关键字)的 rule **可输出多条声明 / 整段机制 CSS**(如 `truncate`、`sr-only`);`!` 与 `@cond` 作用于**整段输出**,故 `sr-only@hover`、`truncate@md` 合法。

2. **`!important` —— 紧跟 value 的后缀 `!`。** 例:`bg:red!`、`bg:red!@hover`。与条件 NOT 靠位置区分:**value 后 `!` = important,`@` 后 `!` = NOT**(`@!disabled`)。

3. **条件 / 选择器 `@…` —— 一段相对 `&` 的选择器或条件,可叠多个。**
   - **`@` 后一段 = 相对 `&`(带类元素)的选择器,最右元素被样式**;`&` **隐含在最前**,仅当它不在开头(如祖先)才显式写。首字符分流:

     | `@` 后首字符 | 含义 | 例 |
     | --- | --- | --- |
     | `.` `#` | 自身类 / id | `@.is-dragging` |
     | `::` | 伪元素 | `@::after` |
     | `> _ + ~` | 目标组合符(子 / 后代 / 相邻 / 后续) | `@>li`、`@_p`、`@>*` |
     | `[` | 任意选择器(`&` 隐含前导,需要时写) | `@[>li.active]`、`@[.parent_&]` |
     | `!` | NOT | `@!disabled` |
     | 字母 | 具名条件(伪类 / 媒体 / 关系 / 断点 / at-rule) | `@hover`、`@md`、`@group-hover`、`@media(...)` |

   - **多个 `@` 语义上恒为 AND**;**不提供 OR**,"或"拆成多个 token。
   - **规范书写顺序(selector-first)**:① 目标/元素选择器(`@>li` `@_svg` `@.cls` `@[…]` `@::after`)→ ② 状态/关系(`@hover` `@checked` `@group-hover`)→ ③ 媒体/环境(`@md` `@dark` `@supports(…)` `@container-*`)。即 `rotate:90@_svg@group-hover@md`。书写顺序 ≈ CSS 嵌套(**选择器在里、at-rule 在外**),读作"改谁 → 何种状态 → 何种环境"。
   - **被样式元素 = 选择器最右**:`@>li` 落在 li、`@hover`/`@.is-dragging` 落在自己。**状态落目标**写进同段:`@>li:hover`(li 自己 hover),而非 `@>li@hover`(= 自己 hover 时的子 li)。跨元素(父态 → 子)用 `@group-*` / `@peer-*`。
   - **断点(mobile-first)**:`@sm`…`@2xl`(min-width ≥)、`@max-sm`…`@max-2xl`(max-width <)、区间叠两条 `@sm@max-lg`、任意 `@min-[600px]` / `@max-[600px]`。不用 `<` / `>`。
   - **容器查询**:`container-` 前缀 —— `@container-sm`、`@container-max-sm`、`@container-min-[475px]`、命名 `@container-sm/sidebar`;**裸 `@sm` = 视口,`@container-*` = 容器**。
   - **任意 at-rule**:`@media(...)` / `@supports(...)`(`()` 内原文查询,读起来即 CSS)。
   - 每个 token 至多一个伪元素;层级由引擎规范化(媒体类 → `@media`,选择器 → 拼接)。

4. **原文区 `()` 与 `[]` —— 内部按字面,不参与符号解析。**
   - 操作符只在**原文区之外(depth 0)**生效。
   - `()` = CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 运算符空格由引擎补全。
   - `[]` = 任意值 / 任意选择器:**`_` 表空格**、`\_` 表字面下划线(`border:[1px_solid_red]`、`m:[1rem_2rem]`)。**不使用 `|` 表空格**(避免与 CSS namespace / 未来扩展冲突)。
   - 值里需**字面的操作符字符**(`@` `!` `/` `>` `_` 等)时,用 `[]` 包裹。

5. **分组 `{decl;decl;…}` —— 局部 DRY,纯展开。**
   - `{}` 内多条声明用 `;` 分隔,每条是 `property:value[!]`。
   - `}` 之后的 `@cond` **分配给组内每条声明**。
   - 生成前展开成单声明原子类,`{}` 自身不产 CSS。例:`{bg:red;c:white;p:4}@hover` = `bg:red@hover c:white@hover p:4@hover`。

## 条件词汇

`@` 后的具名条件**沿用通行的变体名**;选择器构件(`. # :: > _ + ~ [`)按上表分流。多条件**重复 `@`**,否定用前缀 `!`。

| 类别 | 示例 |
| --- | --- |
| 自身类 / id | `@.is-dragging` `@#main` |
| 伪元素 | `@::before` `@::after` `@::placeholder` `@::selection` `@::marker` |
| 目标 | `@>li` `@_p` `@+span` `@~span` `@>*`(所有子) `@_*`(所有后代) |
| 伪类·交互 | `@hover` `@focus` `@focus-visible` `@active` `@visited` `@target` |
| 伪类·结构 | `@first` `@last` `@only` `@odd` `@even` `@first-of-type` `@empty` `@nth-[2n+1]` |
| 伪类·表单 | `@checked` `@disabled` `@enabled` `@required` `@valid` `@invalid` `@in-range` `@read-only` |
| 状态 | `@open` `@inert` |
| 关系 | `@group-hover` `@group-hover/card` `@peer-checked` `@group-has-[…]` `@in-focus` |
| 属性 | `@aria-checked` `@aria-[…]` `@data-active` `@data-[size=large]` |
| 方向 | `@rtl` `@ltr` |
| 媒体·特性 | `@dark` `@light` `@motion-reduce` `@contrast-more` `@forced-colors` `@portrait` `@print` `@starting` |
| at-rule | `@media(...)` `@supports(...)` |
| 任意选择器 | `@[>li.active]`、`@[.parent_&]`(`&` 隐含前导,非开头才写) |

约定:**否定** → 条件前缀 `!`(`@!disabled`),不另造 `not-*`;**通配目标** → `@>*` / `@_*`;**伪元素**用 `@::after`;**容器查询**用 `@container-*` 前缀,区分视口的裸 `@sm`。

## 值

1. **数值默认用原值;scale 由 rule 启用。** 默认 `value` 原样输出,**不自动补单位**(`w:50` → `width:50`)。若属性 rule 启用 scale,则 `4` = `1rem`(1 步 = `0.25rem`,`n` → `n × 0.25rem`),如 `p:4` → `padding:1rem`、`m:2` → `0.5rem`;需要 scale 的属性(如 `w`)在其 rule 里声明。

2. **调色板颜色必须带色阶 `01`–`12`(两位零填充)。** 只提供 `red` / `blue` / `slate` 这类**具名色**(各 12 档),**不内置语义色**(`primary`/`surface` 等由使用者自行用 shortcut 或变量组织)。`bg:red-06`、`c:slate-12` → 查调色板(`var(--color-red-06)`)。**不带色阶的裸名 = CSS 原始值**:`c:red` → `color:red`、`currentColor`、`transparent`、`#fff` 原样输出。任意自定义 CSS 变量经 `$` 逐字引用(`c:$color-card`,见规则 5)。

3. **`/`:颜色后表透明度,其余原样。** 颜色后 `/`(0–100)= 透明度(`bg:red-06/50` = 50% 不透明度);其他位置 `/` **语法层默认原样保留为 CSS 字面**(`aspect:16/9`、`grid-row:1/3`、`16px/1.5`),即 **`/` 不是全局分数操作符**。但**属性 rule 可自行解释其值** —— 如 `w` rule 把 `w:1/2` 解析为 `width:50%`(分数是 preset/rule 行为,非语法符号)。

4. **负值写在值里:`m:-4`**(= `margin:-1rem`)。负号属于值;**不支持** `-m:4`。

5. **主题变量用 `$`(逐字引用 / 定义,靠位置区分)。**
   - **值侧 = 逐字引用**(写变量**全名**):`m:$gap` → `margin:var(--gap)`、`c:$color-card-red` → `color:var(--color-card-red)`。`$` **不做命名空间映射**;要用调色板色走短写 `bg:red-06`(规则 2),两条路径独立。
   - **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`;可带条件,如 `$size:2.5rem@dark`。
   - 组合模式条件即得"该模式下的变量值":`m:$gap@dark`(暗)、`m:$gap@light`(亮)。CSS 变量按模式级联。

6. **多值只能走 `[]`,没有裸多值。** 多值 shorthand 用 `[]` + `_`(原文区):`m:[1rem_2rem]`、`border:[1px_solid_red]`;**不支持裸多值**(`m:4 8`)。`[]` 内按原文,scale 不生效,需写明单位。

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

- **token = CSS 变量**:每个 token 编译成命名空间 CSS 变量(`--color-red-06`、`--spacing`、`--radius-md`、`--breakpoint-sm` …),由属性 rule 驱动工具(`bg:red-06` → `var(--color-red-06)`)。**`$` 为逐字引用**;它与调色板短写 `name-NN` 是两条独立路径,不互相映射。
- **合并默认,所有类别一致**:`theme` 与默认主题**深合并**(含 breakpoints);整类替换用显式重置(`{ $reset: true, … }`)。
- **模式**:`theme.colors` 是**默认模式(`defaultMode`)的色板**;`modes` 只声明**非默认模式**的颜色覆盖(同样带色阶 01–12)。编译成 `:root` + `@media (prefers-color-scheme)` / `.类名` 覆盖对应 CSS 变量;`modeTrigger: 'media' | 'class'` 控制触发。
- **scale**:`spacing` 单基数派生间距(`4 = 1rem`);颜色色阶 `01`–`12`。

## Rules

规则定义"token → CSS":

```ts
rules: [
  // 静态:token → CSS
  ['flex', { display: 'flex' }],
  // 动态:正则 + 函数(match, ctx)
  [/^p:(.+)$/, ([, v], { theme }) => ({ padding: theme.scale(v) })],
]
```

- 函数收到 `[match, ctx]`,`ctx` 含 `theme` 等;CSS 属性用连字符写法(`font-weight`)。
- rule 可返回**多条声明**(对象多键)、二维数组(浏览器 fallback)、改选择器(子元素如 `space-x`)、或**整段 raw CSS**(如 `@keyframes`、`sr-only` 机制块);token 的 `@cond` / `!` 作用于该 rule 的**整段输出**。
- 后定义的 rule 优先级更高;相同 CSS body 的 token 自动合并;动态规则组内按字母序排。固定枚举 → 属性的规则用静态 map(O(1)),不写成正则。
- **别名(`p`/`bg`)、是否启用 scale、调色板映射、断点 token 等都在 rule / preset 里定义**,不属于语法。

## 简写属性策略(longhand 路线)

**决策**:CSS 的**简写属性**——`font`、`grid`、`background`、`mask`、`text-decoration` 简写等——**不提供对应工具类,也不支持 `[…]` 任意值简写**(不做 `font:[…]`、`grid:[…]` 之类的「整段简写值」入口)。**一律不做,无例外。** 提供的是各自的 longhand(`grid-template-columns:`/`grid-template-rows:` 等)。

**理由**:longhand 拆分天然**可组合**(响应式 / 状态 / 条件能分别作用),语义更清晰;整段简写值无法这样拆,且 `_`→空格 的拼接可读性差、易错。

**出路**:确需一次性写多值,用**该 longhand 的任意值**(`grid-template-columns:[repeat(3,1fr)]`),或在自定义 CSS / `@apply` 里写。

**已实现的「带轴/带向」复合不属此列**(它们是 longhand 的可叠加分量,非 CSS 简写属性):`translate`/`scale`(`--T-*-x/y/z`)、`rotate`+`skew`(共享 transform 链)、`filter`/`backdrop-filter`、`box-shadow`/`ring`、渐变引擎、`animate:[a,b]` 等 —— TeaCSS 自有的可叠加机制。渐变/遮罩引擎用独立分量变量(可叠加)而非单一首段变量。

## 重载前缀与歧义分派

部分缩写前缀是**重载**的:同一前缀按值分派到不同 CSS 属性(如 `text:`、`bg:`、`border:`、`outline:`、`ring:`、`shadow:`、`object:`、`list-style:`、`stroke:`、`scrollbar:`、`divide-x:`/`divide-y:` 及方向式 `border-<dir>:`)。

**原则:重载前缀只分派"格式明确"的值** —— 仅凭值的书写格式就能唯一判定目标属性。凡无法从格式判定类型的值(全局关键字 `inherit`/`initial`、CSS 变量 `$x`、任意值 `[…]`),重载前缀一律**不输出**,必须改用对应的**全称前缀**(`bg-color:` / `bg-position:` / `border-width:` / `border-color:` / …)。

以 `bg:` 为例:

| 值的格式 | 判定 | `bg:` 的结果 |
| --- | --- | --- |
| 位置关键字 `center` / `top-left` | 明确(位置) | → `background-position` |
| 带单位 `<length-percentage>` `50%` / `10px` | 明确(位置) | → `background-position` |
| 调色板 `red-09`、命名 `red`、hex `#fff`、`current` | 明确(颜色) | → `background-color` |
| 全局关键字 `inherit` / `initial` / `unset` | **歧义** | 无输出 → 用全称前缀 |
| css 变量 `$x`、任意值 `[…]` | **歧义** | 无输出 → 用全称前缀 |

要点:静态枚举走静态 map,天然优先于动态兜底;"明确"只看值的**词法格式**,不解析括号 / 变量内部;**全称前缀**是消歧的唯一出口,处理全部值(含歧义格式)。该原则适用于所有重载前缀,避免"猜错属性"产生非预期 CSS。颜色检测复用 `helpers/color.ts` 的 `cssNamedColors` + `isDefiniteColor`。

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
| `!` | value 后缀 = `!important`;`@` 后 = NOT |
| `@` | 选择器 / 条件标记:相对 `&`(隐含前导)的选择器片段,最右被样式;含伪类(名)、伪元素(`::`)、目标(`> _ + ~`)、任意(`[…]`)、媒体、关系;多个重复 `@`、恒 AND |
| `&` | 仅 `@[…]` 内、且**仅当不在选择器开头**(如祖先)才显式写;前导默认隐含 |
| `$` | 主题变量:值侧 = 引用 `var(--name)`;属性侧 = 定义 `--name` |
| `/` | 颜色后 = 透明度(0–100);其余 = CSS 字面(原值) |
| `{ ; }` | 多声明分组(`;` 分隔,`@cond` 分配到每条) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值 · 选择器) |

---

# 二、复用与组件层(Shortcuts / Recipes)

> 原子工具语言核心之上的扩展层;不影响核心表达全部工具类。

## Shortcuts

配置里定义,**编译成同名 class**(`.btn { …合并后的工具样式… }`),引用即类名;不引入新符号。

**静态**(名称 → 工具串)与**动态**(`[RegExp, fn]`,同动态 rule):

```ts
shortcuts: {
  btn: 'inline-flex items-center p:4 r:md',
  'btn-green': 'c:white bg:green-06',
}
// 或动态
shortcuts: [
  { btn: 'inline-flex items-center p:4 r:md' },
  [/^btn-(.*)$/, ([, c]) => `bg:${c}-04 c:${c}-12 p:2 r:md`],
]
```

要点:

- **编译成同名 class**(非元素上展开成原子类、非内联):`btn` → `.btn { … }`;含**带条件的工具**(`bg:blue-07@hover`)会生成附加规则 `.btn:hover { … }`。
- **构建时解析**;输出到 `shortcuts` 层(-10);后定义优先;可引用其他 shortcut。
- **`@cond` 作用于整个 shortcut class**:`btn@hover` → `.btn\@hover:hover { … }`,**不是**分配到每条。
- 与**分组 `{}`** 的区别:`{}` 是**内联、无名、展开成单声明原子类**;Shortcut 是**命名 class、编译合并样式**。

## Recipes

结构化组件样式(Button / Card / Tabs / Dialog …),**config-driven full-emit**:配置里定义了 recipe 就完整生成其 `part` / `variant` / `compoundVariants` 的 CSS,**不依赖源码扫描、不做按需裁剪**;一律全量输出,简单可预测,体积靠 gzip + HTTP 缓存摊薄。

### 定义

```ts
defineRecipe({
  name: 'button',
  part: {                                  // 部件 → 基础样式的映射;key 即 part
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
    { when: { size: 'sm', tone: 'primary' }, then: 'gap:1.5' },
  ],
})
```

- **字符串简写**:凡需"`{ part: tokens }` 映射"处,**裸字符串 = `{ root: <string> }`**;只动 root 时免写 `root:`;单 part recipe 整体免 part 键(`part: 'inline-flex px:2 …'`)。
- **命名反映形态**:单数 = 对象映射(`part` / `variant`),复数 = 数组(`compoundVariants`)。
- **不设 `defaultVariant`**:默认值由组件自身 prop 默认值决定;recipe 只描述样式。
- **部件从 `part` 的 key 推断**,不单列;`compoundVariants` 每项 `{ when: 匹配, then: { part: tokens } }`。
- **variant 组名编译成 `data-<name>`,禁用 `scope` / `part` / `state`**(避免与结构属性 / 库运行时 `data-state` 撞名)。

### CSS 产出:selector 与覆盖契约

每个 part 一组,**三段 selector** = `data-scope` + `data-part` + `data-*`,全裹 `:where()`(特异性归 0):

```css
:where([data-scope="button"][data-part="root"]) { … }                              /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }              /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … }  /* compound */
```

- **覆盖契约**:recipe 规则裹 `:where()`(**特异性 0**),其默认值**让位于任何 class**(utility / shortcut / 用户 `className` 都能盖过)。
- **层级**:recipe 进 `recipes` 层(-5,低于 `default`);该层序仅在开启原生 `@layer` 时额外生效,否则以特异性为准。
- **排序**:都裹 `:where()`、特异性恒 0,只看源序;发射顺序固定 **base → variant → compoundVariants**,得 **compound > variant > base**。

### variant vs 运行时 state

**分界:这个值是不是组件当 prop 传的?** 设计 variant(prop 驱动、封闭集合、要类型)放 `variant` 字段;运行时 state(浏览器 / 库设的,如 hover、`data-state=open`)**不进字段**,在 part 的 token 里用 `@` 条件写(`bg:slate-02@hover`、`bg:slate-03@data-[state=open]`)。好处:`VariantProps` 只含真正的 prop,不被库状态污染。

复合组件(Tabs 等)不需要新字段:多部件 → `part` 扁平 map;一个 variant 跨多部件 → variant 值是 `{ part: tokens }`;嵌套不同组件靠各自 `data-scope` 命名空间隔离;跨部件/父态驱动(逃生口)在某 part 的 token 用 `@[…]` 引用兄弟 `[data-part=…][data-state=…]`。

**响应式 variant 不做**:variant 值不随断点切(会 CSS 组合爆炸);响应式放 token 内的 `@md`,或在组件层条件切 prop。

### 消费契约:DOM 与命名

recipe 编译出的 CSS 靠这套 data 属性命中(**生成 `data-*` 的运行时 helper 不在当前范围**):

```txt
data-scope = 组件范围(button / card / tabs)
data-part  = 组件部件(root / icon / label / trigger / content)
data-*     = variant 或 state(data-size / data-tone / data-state)
```

用户覆盖:`className`(root)+ 每部件 `classPart`。

---

# 三、文档画廊(Storybook)

`@teacss/preset-standard` 覆盖了完整的标准 CSS 工具词汇(25 个 rule 模块,数百词条 —— 见 `docs/knowledge/vocabulary-coverage.md`),Storybook 画廊把它渲染成可浏览的视觉契约。

- **按 CSS 属性拆页(teasim 式)**:每个 `rules/<category>` 组以一个 **demo 故事**领头,后接**每个 CSS 属性一页**的纯表格故事(`rules/sizing` → `width`、`min-width`、…)。约 120–150 个故事。
- **生成式参考表,单一真源**:每个属性页的 class → 输出表由 `gen-vocab` 生成器把 token 跑过 `presetStandard` 得到(`tables.generated.json`),用共享 `VocabTable` 组件渲染,永不与代码漂移。词条同时记入 `docs/knowledge/vocabulary.md`(规范清单)。
- **主题**:`light` / `dark` 切换(`withThemeByClassName`)。
- 站点由 `bun run docs:build` 构建(Storybook → `storybook-static/`),部署在 Cloudflare Pages(配置在 dashboard,不在仓库)。

新增 rule 类别 / 属性时如何加页,见 [`docs/guides/storybook-gallery.md`](../guides/storybook-gallery.md)。

---

# 四、编辑器智能(language-service / language-server)

按 *core 拥有机制、preset 拥有词汇、工具包消费二者* 的边界,智能本身是机制、LSP 协议只是一种传输,因此拆成两层:

- **`@teacss/language-service`** —— 框架无关的编辑器智能库,在 `TextDocument` 上提供:语义 token、补全、hover(展示 token 的输出 CSS)、文档颜色、matched positions;**不依赖 LSP `Connection`**。承载 token 分解 + preset 分类器(`tokenSegments`)、语义 token legend、color/css helper、上下文/配置管理。非 LSP 宿主(Web playground、构建期检查器、Monaco/CodeMirror)可直接复用。
- **`@teacss/language-server`** —— 基于 service 的**薄 LSP 适配**:`server.ts`(stdio/IPC 入口、能力注册、watcher)+ 每个能力薄薄一层 LSP 形状适配(`SemanticTokensBuilder`、`CompletionItem`)。

实现要点:

- **UnoCSS 式智能**重新落在 TeaCSS core/preset 与 TeaCSS 配置上(退掉 `unocss` 命名);配置命名空间用 `teacss`(`teacss.config` / `teacss/*` 请求),`unocss` 仅作 fallback 别名。
- **Master-CSS 式 token 高亮**:用 LSP semantic tokens(`full`),把每个 token 按文法分解成 property / `:` 分隔 / value(数值 vs 字符串)/ `!` important / 每个 `@cond`(整体一个 `decorator`)。高亮复用 core 的 `parseClassToken`,offset 永远对齐;只着色 generator 确认的 token。
- 补全能力消费 `@teacss/autocomplete`(suggestion 引擎)。

---

# 五、测试与验证

"每个包都被有意义地测过"是仓库的**强制属性**:

- 每个 `packages-engine/*` · `packages-presets/*` · `packages-integrations/*` 包都有 ≥1 个**行为测试**(构造真实公共入口、断言真实输出:生成的 CSS、转换后的源、CLI 退出/输出、LSP token),不许 `expect(true)` 占位。
- **门禁 `scripts/check-tests.mjs`** 在 `bun test` 前扫描所有包,任何包无 `*.test.ts` 即失败并指名 —— 缺口不会再悄悄出现,绿色即证明整个工作区可用。
- `cli` / `vscode` 的冒烟针对构建产物(`bun run build` 后跑,缺 `dist/` 时跳过而非失败);`preset-icons` 用内联自定义集合离线测,不引 `@iconify-json`。
- 测试用 `bun:test`(从 `"bun:test"` import;`expect().toEqual()`),不用 vitest。

---

# 未来 / 未实现

以下方向尚未实现(原 v10 codebase-health 草案 + v1 待定项),保留为后续工作:

**代码健康(behavior-preserving,各自独立可发可回退)**

- **A. 拆解 `@teacss/core` 的 god-object**:`generator.ts`(~945 行)与 `types.ts`(~1126 行)沿管线接缝(parse → resolve → match → layer → emit)拆成内聚模块,公共导出面不变。
- **B. 强化测试门禁**:`check-tests.mjs` 现在只查"有没有测试文件";检出"全 skip / 空断言"的包,并决定是否加轻量覆盖率信号 —— v08「绿色应证明工作区可用」的收尾。
- **C. 打包正确性检查**:CI 校验每个包"运行期 external 的 import 都已声明依赖"且 `types`/`exports` 目标存在,把一类潜在发布 bug 变成显式失败。
- **D. typed core seam**:用 core 的小型 typed 访问器替换 `@teacss/language-service` 对 generator 私有解析缓存的 `@ts-expect-error` 访问 —— 工具消费契约而非私有字段。
- **E.(更轻)收敛 `export *` 的公共面泄漏**:为每个包显式定义 public entrypoint。

**语言/复用层待定**

- **`@apply` / CSS 文件内用法**:在 `.css` / CSS-in-JS 里组合 token。
- **自定义条件 / 变体**:用户定义 `@xxx`。
- **Recipes 运行时**:`defineRecipe` → props→`data-*` 的 helper + `VariantProps` 类型生成(当前只定了 CSS 产出 + DOM 数据属性契约)。

> 性能优化暂不在列:目前无性能预算或测量基线,无基线提性能工作为时过早 —— 若有实感的慢(大项目、watch、编辑器延迟),另起 measurement-first 提案。
