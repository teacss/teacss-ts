# TeaCSS v0 — 语言总览与已实现功能

> **状态:Implemented.** 本文是当前版本(v0)已实现功能的单一记录,取代原先按版本拆分的 v00–v09 提案(git 历史仍保留)。文末「未来 / 未实现」一节列出尚未落地的方向。

## 第一准则:LLM 友好

> **TeaCSS 的首要受众是大模型。一切语言与设计取舍,以"对 LLM 友好"为第一基准 —— 可预测性(clarity)优先于简短(brevity)。**

这是评判任何调整的最高准则:当便利性、简短、或对其他工具的肌肉记忆与"模型能否零推理地预测输出"冲突时,**一律让位于可预测性**。

具体表现为:

- **前缀 ↔ 属性一一对应(双射)**:既不做"按值的书写格式变身成多个属性"的重载分派(已取消所有按值分派的重载前缀),也不让同一属性并存多个缩写别名(已取消并存缩写)。见下文「前缀一一对应属性」与「一个属性一个前缀」两节。
- **显式优于隐式、确定优于聪明**:宁可写长一点的全称(`text-color:`),也不要让模型去猜 `text:red-800` 命中的是颜色还是别的。
- **可从源码文本预测**:输出能仅凭 token 文本推断,不依赖"背哪条规则有特例"。

后续每次设计决策,都应先回到这一准则再判断怎么调整。

## 怎么读这篇文档

TeaCSS 把"写一条 CSS"压缩成一个 class 名。读懂整套语法,先记住一句话:

> **一个 class = 一条声明 + 可选的 `!important` + 一串 `@` 条件。**

拿一个完整例子拆开看:`bg-color:red-500@hover@md`

| 片段 | 角色 | 含义 |
| --- | --- | --- |
| `bg-color` | 属性 | 别名,展开为 `background-color` |
| `red-500` | 值 | 调色板 `red` 的第 `500` 档(语义编号,见 §值 2) |
| `@hover` | 条件 | 悬停状态 |
| `@md` | 条件 | 视口 ≥ `md` 断点 |

读作:**"视口在 md 以上、且悬停时,背景色取 red-500。"** 整套语言就是这一个形态的展开。

本文分四部分:

1. [原子语言核心](#一原子语言核心) —— token 形态、条件、值、主题、规则、层级。
2. [复用与组件层](#二复用与组件层shortcuts--recipes) —— Shortcuts 与 Recipes。
3. [编辑器智能](#三编辑器智能language-service--language-server) —— 语言服务与 LSP。
4. [测试与验证](#四测试与验证) —— 测试门禁。

---

# 一、原子语言核心

## 核心思想

一个 class token 由三部分组成:**一条声明、一个可选的 `!`、一串 `@` 条件**。

- **声明**是 `property:value`(如 `p:4`),或一个没有 `:` 的**裸关键字**(只有值、没有属性,如 `flex`、`hidden`)。冒号只做一件事:分隔属性和值。
- **`@` 统管一切"相对当前元素的选择器与条件"** —— 伪类、伪元素、目标子/后代/兄弟、关系、媒体查询、任意选择器,在语法上都是同一回事。可以叠加多个,语义恒为 AND,**最右边的元素就是被样式化的那个**。
- **跨声明的复用**:同一元素上的多条声明可用**分组 `{}`** 就地合并(局部 DRY)。更高层的复用(**Shortcuts**、**Recipes**)见第二部分。

## Token 形态

整体形态:

```txt
(property:value | keyword)[!](@cond)*
```

- 声明有**两种写法**:`property:value`(如 `p:4`),或**裸关键字**(没有 `:`,只有值,由静态规则解析,如 `flex`、`hidden`、`truncate`)。
- 从左到右是**"主体 → 修饰"**:一个 token 可以尾随**多个** `@cond`。token 内部**不含空格**,且 `[]`、`()` 不嵌套。

一组真实例子:

```txt
flex                            裸关键字 → display:flex
block                           裸关键字 → display:block
bg-color:red                    属性:值
bg-color:red!                   带 !important
w:calc(100%-1rem)               值里直接写 CSS 函数
hidden@max-sm                   带断点条件
bg-color:red@hover              带状态条件
bg-color:red@::after            作用到伪元素
bg-color:red@>li:hover          作用到子元素 li 的 hover
bg-color:red@.is-dragging@md    叠加自身类 + 媒体条件
content:[""]@>li::after         任意值 + 子元素伪元素
```

> **CSS 是怎么生成的**:整个 token 作为 class 名,生成时**转义特殊字符**(`:` `@` `/` `[` `]` `!` `.` 等),例如 `bg-color:red` → `.bg-color\:red`;每个 `@` 段再拼成真实选择器(`@hover` → `…:hover`、`@::after` → `…::after`、`@>li` → `… > li`)。这一步由引擎自动完成。

## 结构规则

以下五条规则定义了一个 token 怎样被切分和解析。

**1. 声明 = `property:value` 或裸关键字。**

- 含有 depth-0 `:` 时,按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内部的 `:` 不算),左边是属性、右边是值;值一直延伸到**第一个 depth-0 的 `!` 或 `@`** 为止。值可以直接写 CSS 函数(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。
- 不含 depth-0 `:` 的 token 就是**裸关键字**(只有值,由静态规则解析:`flex` → `display:flex`、`block` → `display:block`)。它同样可以挂 `!` 和 `@cond`(如 `flex@md`、`hidden@max-sm`)。
- 一个 token 的规则**可以输出多条声明,甚至整段机制 CSS**(如 `truncate`、`sr-only`);此时 `!` 和 `@cond` 作用于**整段输出**,所以 `sr-only@hover`、`truncate@md` 都合法。

**2. `!important` = 紧跟在值后面的 `!`。**

例如 `bg-color:red!`、`bg-color:red!@hover`。它和条件里的 NOT 靠位置区分:**值后面的 `!` 是 important,`@` 后面的 `!` 是 NOT**(如 `@!disabled`)。

**3. 条件 / 选择器 `@…` = 一段相对当前元素的选择器或条件,可叠加多个。**

每个 `@` 段都是一段相对 `&`(带类的元素)的选择器,**最右边的元素被样式化**;`&` 默认隐含在最前面,只有当它不在开头(比如表示祖先)时才显式写出。`@` 后的**首字符**决定这段是什么:

| `@` 后首字符 | 含义 | 例 |
| --- | --- | --- |
| `.` `#` | 自身类 / id | `@.is-dragging` |
| `::` | 伪元素 | `@::after` |
| `> _ + ~` | 目标组合符(子 / 后代 / 相邻 / 后续) | `@>li`、`@_p`、`@>*` |
| `[` | 任意选择器(`&` 隐含前导,需要时写) | `@[>li.active]`、`@[.parent_&]` |
| `!` | NOT | `@!disabled` |
| 字母 | 具名条件(伪类 / 媒体 / 关系 / 断点 / at-rule) | `@hover`、`@md`、`@group-hover`、`@media(...)` |

几条要点:

- **多个 `@` 恒为 AND**;**不提供 OR** —— "或"的语义请拆成多个 token。
- **书写顺序遵循 selector-first**:① 先写目标/元素选择器(`@>li` `@_svg` `@.cls` `@[…]` `@::after`)→ ② 再写状态/关系(`@hover` `@checked` `@group-hover`)→ ③ 最后写媒体/环境(`@md` `@dark` `@supports(…)` `@container-*`)。例如 `rotate:90@_svg@group-hover@md`。这个顺序约等于 CSS 嵌套(**选择器在里、at-rule 在外**),读作"改谁 → 何种状态 → 何种环境"。
- **被样式化的永远是选择器最右端**:`@>li` 落在 li 上,`@hover` / `@.is-dragging` 落在自己身上。要表达"目标自身的状态",把状态写进同一段:`@>li:hover` 是 li 自己 hover,而 `@>li@hover` 则是"我 hover 时的子 li"。跨元素(父态驱动子)用 `@group-*` / `@peer-*`。
- **断点是 mobile-first**:`@xs`…`@xl` 是 min-width(≥),`@max-xs`…`@max-xl` 是 max-width(<),区间叠两条(`@sm@max-lg`),任意值用 `@min-[600px]` / `@max-[600px]`。断点名/值来自 `theme.breakpoint`(可改可加),不使用 `<` / `>`。
- **容器查询**加 `container-` 前缀:`@container-sm`、`@container-max-sm`、`@container-min-[475px]`、命名 `@container-sm/sidebar`。换言之**裸 `@sm` 指视口,`@container-*` 指容器**。
- **任意 at-rule**:`@media(...)` / `@supports(...)`,括号内原文照搬,读起来就是 CSS。
- 每个 token 至多一个伪元素;层级由引擎规范化(媒体类归入 `@media`,选择器拼接)。

**4. 原文区 `()` 与 `[]` —— 内部按字面处理,不参与符号解析。**

- 操作符只在**原文区之外(depth 0)**才生效。
- `()` 是 CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 的运算符空格由引擎补全。
- `[]` 是任意值 / 任意选择器:**`_` 表示空格**,`\_` 表示字面下划线(`border:[1px_solid_red]`、`m:[1rem_2rem]`)。**不用 `|` 表示空格**(避免与 CSS namespace 及未来扩展冲突)。
- 当值里需要**字面的操作符字符**(`@` `!` `/` `>` `_` 等)时,用 `[]` 包起来。

**5. 分组 `{decl;decl;…}` —— 局部 DRY,纯展开。**

- `{}` 内多条声明用 `;` 分隔,每条都是 `property:value[!]`。
- `}` 之后的 `@cond` **分配给组内每一条声明**。
- 生成前会展开成一个个单声明原子类,`{}` 本身不产生 CSS。例如 `{bg-color:red;text-color:white;p:4}@hover` 等价于 `bg-color:red@hover text-color:white@hover p:4@hover`。

> **为什么是 `{ ; }`,而不是 `( )` + 空格(设计决策)。** 定界符要无歧义、且不含内部空格:
> - **空格是 class 的提取分隔符**(token 从 class 字符串按空白切分,故"token 内无空格")。用空格作组内分隔,`(a b c)@cond` 在解析前就会被 class 列表拆成多块 —— 分组被撕碎。
> - **`( )` 已是字面 CSS 函数区**(`calc(...)`、`rgb(...)`、`var(...)`、`@media(...)`);再兼任分组要靠位置/括号深度消歧,且现代函数参数本身含空格(`rgb(255 0 0)`、`color-mix(in oklab, …)`)会与空格分隔符冲突。
> - `{ ; }` 在 CSS 的值/选择器语法里**未被占用**,是唯一干净的定界符;按第一准则(LLM 友好、可预测性优先),它优于任何需要按上下文消歧的方案。

## 条件词汇

`@` 后的具名条件沿用通行的变体名;选择器构件(`. # :: > _ + ~ [`)按上一节的首字符表分流。多个条件就重复 `@`,否定用前缀 `!`。

| 类别 | 示例 |
| --- | --- |
| 自身类 / id | `@.is-dragging` `@#main` |
| 伪元素 | `@::before` `@::after` `@::placeholder` `@::selection` `@::marker` |
| 目标 | `@>li` `@_p` `@+span` `@~span` `@>*`(所有子) `@_*`(所有后代) |
| 伪类·交互 | `@hover` `@focus` `@focus-visible` `@active` `@visited` `@target` |
| 伪类·结构 | `@first` `@last` `@only` `@odd` `@even` `@first-of-type` `@empty` `@nth-[2n+1]` |
| 伪类·表单 | `@checked` `@disabled` `@enabled` `@required` `@valid` `@invalid` `@user-valid` `@user-invalid` `@in-range` `@read-only` |
| 状态 | `@open` `@inert` |
| 关系 | `@group-hover` `@group-hover/card` `@peer-checked` `@group-has-[…]` `@in-focus` · `@group-aria-checked` `@peer-aria-[…]` `@group-data-active` `@in-aria-*`(group/peer/in 接 aria/data,v00.34) |
| 属性 | `@aria-checked` `@aria-[…]` `@data-active` `@data-[size=large]` |
| 方向 | `@rtl` `@ltr` |
| 媒体·特性 | `@dark` `@light` `@motion-reduce` `@motion-safe` `@contrast-more` `@contrast-less` `@forced-colors` `@portrait` `@landscape` `@print` `@starting` |
| 媒体·特性(v00.33) | `@os-dark` `@os-light`(永远 OS 媒体查询,区别于随 modeTrigger 的 `@dark`/`@light`) · `@transparency-safe` `@transparency-reduce` · `@pointer-coarse` `@pointer-fine` `@touch` `@stylus` |
| 媒体·特性(v00.34) | `@inverted-colors` `@noscript`(`scripting: none`) · `@pointer-none` `@any-pointer-fine` `@any-pointer-coarse` `@any-pointer-none` |
| at-rule | `@media(...)` `@supports(...)` `@container(...)` |
| 任意选择器 | `@[>li.active]`、`@[.parent_&]`(`&` 隐含前导,非开头才写) |

几个与常见框架不同的约定:**否定**用条件前缀 `!`(`@!disabled` → `:not(:disabled)`;**也否定 at-rule**:`@!forced-colors` → `@media not (…)`、`@!supports(…)`/`@!grid` → `@supports not (…)`,等价于 Tailwind 的 `not-*`,v00.34),不另造 `not-*` 前缀;**通配目标**写 `@>*` / `@_*`;**伪元素**写 `@::after`;**容器查询**用 `@container-*` 前缀,以区别于指代视口的裸 `@sm`。

## 值

值侧有六条规则,决定数字、颜色、变量等如何被解释。

**1. 数字默认原样输出,scale 由规则按需启用。** 默认情况下值原样输出、**不自动补单位**(`w:50` → `width:50`)。如果某个属性规则启用了 scale,则 `4` = `1rem`(每步 `0.25rem`,即 `n × 0.25rem`):`p:4` → `padding:1rem`、`m:2` → `margin:0.5rem`。哪些属性走 scale,由各自的规则声明。

**2. 调色板颜色必须带色阶 `100…950`(语义编号,v00.32)。** 只提供 `red` / `blue` / `slate` 这类**具名色**(每色 12 档:`100 150 200 300 400 500 600 700 800 850 900 950`,号段直接编码用途——100/150 背景、200/300/400 交互、500/600/700 边框、800/850 实底、900/950 文字;`150`/`850` 为两个半档),**不内置语义色**(`primary`/`surface` 等由使用者用 shortcut 或变量自行组织)。`bg-color:red-500`、`text-color:slate-950` 会去查调色板(`var(--color-red-500)`)。**不带色阶的裸名当作 CSS 原始值**:`text-color:red`、`currentColor`、`transparent`、`#fff` 原样输出。任意自定义 CSS 变量用 `$` 逐字引用(`text-color:$color-card`,见规则 5)。

**3. `/` 在颜色后表示透明度,其余位置原样保留。** 颜色后接 `/`(0–100)是透明度:`bg-color:red-500/50` 即 50% 不透明度。其他位置的 `/` 默认作为 CSS 字面原样保留(`aspect:16/9`、`grid-row:1/3`、`16px/1.5`)—— 也就是说 **`/` 不是全局的分数操作符**。不过**属性规则可以自行解释它**:比如 `w` 规则把 `w:1/2` 解析为 `width:50%`(分数是 preset/规则的行为,不是语法符号)。

**4. 负值写在值里:`m:-4`**(= `margin:-1rem`)。负号属于值;**不支持** `-m:4`(属性侧不带符号)。

**5. 主题变量用 `$`,引用与定义靠位置区分。**

- **值侧 = 引用**(写变量全名):`m:$gap` → `margin:var(--gap)`、`text-color:$color-card-red` → `color:var(--color-card-red)`。`$` **不做命名空间映射**;要用调色板色请走短写 `bg-color:red-500`(规则 2),两条路径互相独立。
- **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`,也可带条件,如 `$size:2.5rem@dark`。
- 配合模式条件即得"该模式下的变量值":`m:$gap@dark`、`m:$gap@light`。CSS 变量按模式级联。

**6. 多值只能走 `[]`,没有裸多值。** 多值 shorthand 用 `[]` 配合 `_`(原文区):`m:[1rem_2rem]`、`border:[1px_solid_red]`;**不支持裸多值**(如 `m:4 8`)。`[]` 内按原文处理,scale 不生效,需写明单位。

## 主题(Theme)

设计 token 在 `teacss.config.ts` 的 `theme` 里定义(就是一个 TS 对象),规则通过 `ctx.theme` 读取。

```ts
defineConfig({
  theme: {
    colors: {                                    // 具名色(red/blue/slate…),每色含 100…950 色阶;不内置语义色
      red:   { '100': '…', /* … */ '950': '…' },
      blue:  { '100': '…', /* … */ '950': '…' },
      slate: { '100': '…', /* … */ '950': '…' },
    },
    spacing: '0.25rem',                          // 单基数:n × spacing(4 = 1rem)
    breakpoint: { xs: '520px', sm: '768px', md: '1024px', lg: '1280px', xl: '1640px' },  // @sm…@xl 读这里(可加自定义名)
    containers: { sm: '24rem', md: '28rem' },    // 容器独立尺度
    radius: { sm: '…', md: '…' }, font: { sans: '…', mono: '…' }, shadow: { md: '…' },
  },
  modes: {                                       // 非默认模式覆盖:同样带 100…950 色阶
    dark: { colors: { slate: { '01': '…', /* … */ '12': '…' } } },
  },
  modeTrigger: 'media',   // 'media' | 'class'
  defaultMode: 'light',   // 默认模式 = theme.colors,无需在 modes 里重复
})
```

几条要点:

- **token 即 CSS 变量**:每个 token 编译成带命名空间的 CSS 变量(`--color-red-500`、`--spacing`、`--radius-md`、`--breakpoint-sm` …),由属性规则驱动工具(`bg-color:red-500` → `var(--color-red-500)`)。`$` 是逐字引用,与调色板短写 `name-NN` 是两条独立路径,互不映射。
- **与默认主题深合并,所有类别一致**:你写的 `theme` 与默认主题**深合并**(包括 breakpoints);要整类替换用显式重置(`{ $reset: true, … }`)。
- **模式**:`theme.colors` 是**默认模式**(`defaultMode`)的色板;`modes` 只声明**非默认模式**的颜色覆盖(同样带 100…950 色阶)。编译成 `:root` 加 `@media (prefers-color-scheme)` 或 `.类名` 覆盖对应 CSS 变量;`modeTrigger: 'media' | 'class'` 控制触发方式。
- **scale**:`spacing` 单基数派生间距(`4 = 1rem`);颜色按 `01`–`12` 色阶。

## 规则(Rules)

规则就是"token → CSS"的映射,分静态和动态两种:

```ts
rules: [
  // 静态:固定 token → 固定 CSS
  ['flex', { display: 'flex' }],
  // 动态:正则 + 函数(match, ctx)
  [/^p:(.+)$/, ([, v], { theme }) => ({ padding: theme.scale(v) })],
]
```

- 动态规则的函数收到 `[match, ctx]`,`ctx` 里有 `theme` 等;CSS 属性名用连字符写法(`font-weight`)。
- 一条规则可以返回**多条声明**(对象多键)、**二维数组**(浏览器 fallback)、**改写选择器**(如 `space-x` 作用到子元素)、或**整段 raw CSS**(如 `@keyframes`、`sr-only` 机制块);token 的 `@cond` / `!` 作用于这条规则的**整段输出**。
- 后定义的规则优先级更高;CSS body 相同的 token 自动合并;动态规则组内按字母序排列。**固定枚举 → 属性**的规则用静态 map(O(1)),不写成正则。
- **别名(`p`/`bg`)、是否启用 scale、调色板映射、断点 token 等都在规则 / preset 里定义**,不属于语法本身。

> **v00.31 分组(已实现)**:`rules/*.ts` 源码与 Storybook 画廊统一按 **29 个对齐 CSS 规范模块的分组**组织——一组一文件,`rules/index.ts` 按分组顺序聚合,画廊侧边栏同序。纯组织重排:**类名 / 生成的 CSS / 公共 API 均不变**,每条 class 的输出逐条等价(`gallery-parity` 逐 class 校验 + 排序后规则集合与重排前完全一致)。分组顺序:variable · spacing · sizing · positioning · flexbox · grid · alignments · layout · containment · fonts · typography · text · counters · backgrounds · borders · shadows · filters · compositing · masking · transforms · transitions · animations · scrolling · tables · interactivity · svg · rendering · a11y。画廊内各属性页另按 CSS 亲和度成组排序(非字母序),控制权落在各 `*.stories.tsx` 的 export 顺序。

## 简写属性策略:走 longhand,不做 CSS 简写

**决策**:CSS 的**简写属性**(`font`、`grid`、`background`、`mask`、`text-decoration`、`list-style` 简写等)**既不提供工具类,也不支持 `[…]` 任意值简写**(即不做 `font:[…]`、`grid:[…]` 这类"整段简写值"入口)。提供的是各自的 longhand(`grid-template-columns:`、`bg-color:`、`list-style-type:` 等)。

> **例外:** 只有 `border` / `outline` 保留为前缀,且**常用路径不发简写** —— 用 `--T` 默认变量 + longhand 组合,原始 `border:[…]` 简写仅作显式逃生口。其它简写(`background`、`list-style`)一律走 longhand(`bg-color:`/`bg-position:`、`list-style-type:`/`list-style-position:` …):这些 CSS 简写会**重置兄弟 longhand**、又无组合收益,留着违反可预测性。

> **`animation:` 是具名动画引擎,裸值取主题、`[…]` 走 raw(同其它前缀)。** `animation:<name>`(裸值)从 `theme.animation` 解析 shorthand + 按需发 `@keyframes`(见下文动画段),`animation:none` 复位;`animation:[…]` / `$var` 是 raw shorthand 逃生口(逐字,不展开主题、不发 keyframes)。分派纯按词法:裸值 = 主题 keyframe 名,`[…]` = 任意值 —— 和 `p:4`(scale)对 `p:[16px]`(任意)同构,不按值猜。曾经的动词前缀 `animate:` 已并入 `animation:`:既然裸值/`[…]` 已经把"具名 vs 逐字"分清,动词没必要再单独存在。**不另发** bare raw shorthand(不写 `animation:spin_2s` 这种裸逐字),自定义动画走 `[…]` 或 `animation-*` longhand + `keyframes:<name>`。

**为什么**:longhand 拆开后天然**可组合** —— 响应式 / 状态 / 条件能分别作用在每个子属性上,语义更清晰;而一个整段简写值无法这样拆,再加上 `_`→空格 的拼接,可读性差、易出错。

**真要写整段时的出路**:用对应 longhand 的任意值(`grid-template-columns:[repeat(3,1fr)]`),或者干脆在自定义 CSS / `@apply` 里写。

**注意**:已实现的「带轴/带向」复合**不属于** CSS 简写(它们是 longhand 的可叠加分量):`translate`/`scale`(`--T-*-x/y/z`)、`rotate`+`skew`(共享 transform 链)、`filter`/`backdrop-filter`、`box-shadow`/`ring`、渐变引擎等都是 TeaCSS 自有的可叠加机制。渐变/遮罩引擎用独立分量变量(可叠加)实现,而非单一首段变量。**背景**(`bg-linear`/`bg-from`…→ `background-image`)、**遮罩**(`mask-linear`…→ `mask-image`)、**边框**(`border-linear`/`border-from`…→ `border-image-source`,各用独立的 `--T-bg-gradient-*` / `--T-mask-*` / `--T-border-gradient-*` 分量变量,互不干扰、可同元素共存)三套渐变引擎同构。

## 前缀一一对应属性(无按值分派重载)

> **已实现。** 早期版本有一批**重载前缀**:同一个前缀按值的书写格式分派到不同 CSS 属性(如 `text:red-800` 当颜色、`text:center` 当对齐;`bg:` 按值分到 position / color)。它们已**全部移除** —— 每个前缀现在只对应一个属性,模型零推理即可预测输出(第一准则:可预测性优先)。

具体替换(均已落地):

| 旧重载前缀 | 现在改用 |
| --- | --- |
| `text:` | `text-align:` / `text-transform:` / `text-wrap:` / `text-orientation:` / `text-overflow:` / `text-color:` |
| `bg:` | `bg-color:` / `bg-position:` / `bg-size:` …(各 longhand) |
| `border:` / `border-<dir>:` | `border-width:` / `border-style:` / `border-color:`(+ 方向式);裸 `border` 默认可见,`border:[…]` 为整段逃生口 |
| `outline:` | `outline-width:` / `outline-style:` / `outline-color:`;裸 `outline` 默认可见 |
| `ring:` / `inset-ring:` | `ring-width:` / `ring-color:`(`inset-ring-*` 同);裸 `ring` / `inset-ring` 保留 |
| `shadow:` | `box-shadow:`(值) / `shadow-color:`(色) |
| `inset-shadow:` / `text-shadow:` | 值前缀保留;色走新增的 `inset-shadow-color:` / `text-shadow-color:` |
| `object:` / `list-style:` / `stroke:` / `scrollbar:` | 各自 longhand(`object-fit:` / `list-style-type:` / `stroke-width:` / `scrollbar-width:` …) |
| `divide-x:` / `divide-y:` | `divide-x-width:` / `divide-color:` / `divide-style:`(裸 `divide-x` / `divide-y` 保留) |
| `decoration:` | `decoration-line:` / `decoration-style:` / `decoration-color:` / `decoration-thickness:` |

副作用是**正向**的:`bg-color:$x`、`bg-color:[…]` 这类带变量/任意值的写法现在能正常输出(过去会被重载的"歧义不分派"静默吞掉)。颜色检测仍复用 `helpers/color.ts` 的 `cssNamedColors` + `isDefiniteColor`。

## 一个属性一个前缀(无并存缩写)

> **已实现。** 上一节让"一个前缀 → 一个属性";这一节是其对偶:取消"一个属性 → 多个前缀"的并存缩写别名,使**前缀 ↔ 属性真正双射** —— 模型对任一属性只有一种写法,既不在多个同义前缀间选,也不必知道它们等价。

**命名策略:curated「最清晰好记者胜」**(逐属性挑最清晰、最可预测的那个,删另一个;不机械取最长):

- **删晦涩截断、留全称**:`line-h`→`line-height:`、`lsp`→`letter-spacing:`、`fwt`→`font-weight:`、`justify-c`→`justify-content:`、`align-i`→`align-items:`、`bsp`→`border-spacing:` …
- **清晰短名可作规范名、删较长同义名**:`vis`(visibility)、`z`(z-index)、`mix-blend`(mix-blend-mode)、`snap-*`(scroll-snap-*)、`backface-vis`、`content-vis`、`animation-fill`/`-play`/`-timing`/`-iteration` …(`display` / `isolation` 等本身已够短、且无歧义短名的属性,直接用全名前缀 `display:` / `isolation:`,不在此列)
- **取中间名**(比真实全称短、比裸名明确):`transition-timing`(← transition-timing-function)、`animation-iteration`(← animation-iteration-count)、`box-decoration`(← box-decoration-break)。
- **颜色族统一 `-color` 后缀**(连 SVG paint):`accent-color` / `caret-color` / `fill-color` / `stroke-color`,与 `text-color:` / `bg-color:` / `fill-opacity:` 一致。
- **font 半名规范化到真实 CSS 名**:`font-variant-numeric:`、`font-feature-settings:`。
- **归属判据**:去掉家族前缀后裸短名是否仍独特?泛词(`grow`/`duration`/`auto-columns`)留家族全称(`flex-grow`/`transition-duration`/`grid-auto-columns`);仍独特的(如 `snap`)可留短。

**保留**:单一形态、本就无并存别名的短前缀(`p`/`m`/`w`/`h`/`gap`/`square`/`inset`/`order` …)作为该属性的唯一规范名保留,不改全称。完整逐对清单见 `vocabulary.md`。

**v00.03 微调(已实现)**:复盘后把三处短名改得更明确——① `overscroll`/`-x`/`-y` → 全称 `overscroll-behavior`/`-x`/`-y`;② 语义重命名 `size`/`min-size`/`max-size` → `square`/`min-square`/`max-square`(设的是等宽高的正方形);③ `border-image-repeat` → `border-repeat`(对齐 `bg-repeat`/`mask-repeat` 的 `-repeat` 族,属性仍是 border-image-repeat)。旧前缀一律不再产出。

**inline 逻辑方向去重(已实现)**:逻辑 inline 轴此前有两套等价后缀——单字母 `s`/`e` 与三字母 `is`/`ie`(均 → `*-inline-start`/`-end`)。按"一个属性一个前缀",删三字母 `is`/`ie`、留单字母 `s`/`e`(与 block 轴只有 `bs`/`be`、无单字母形对称)。涉及 `p`/`m`/`scroll-m`/`scroll-p`/`border-<dir>` 各族;`mis`/`pis`/`border-is` 等不再产出。(border-radius 角的 `is`/`ie` 是另一套逻辑角映射,不受影响。)

**v00.30 批次(已实现)**:一轮词汇微调与新增,沿用「短前缀但输出属性保持 W3C 全名」的既有惯例——

- **前缀改名**:text-emphasis 四前缀去 `text-`(`emphasis-style:` / `emphasis-color:` / `emphasis-position:` / `emphasis:`,输出仍 `text-emphasis-*`);`font-feature-settings:` 缩为 `font-feature:`;`bg-attach:` 加长为 `bg-attachment:`。旧前缀一律不再产出。
- **收紧枚举**:`position-area` 改为枚举单关键字(`position-area:top`)并去掉盲透传——未枚举的裸 ident(拼写错误)不再放行,组合仍用 `[…]`(贴「no blind pass-through」)。
- **新增**:`text-decoration-line` 补裸值族 `underline` / `overline` / `strikeline`(→ line-through) / `blinkline`(→ blink) / `noneline`(→ none),`blink`/`none` 仅作前缀值不出裸形;新增 `font-variant` **简写**属性(`font-variant:`),与 `font-variant-numeric:` longhand 并存。

## 层级与覆盖

输出按层(layer)排序,数字越大越靠后、优先级越高:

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

- 输出按 layer 升序;覆盖优先级因此是 **default > dynamic > recipes > shortcuts > preflights**。
- 所以**工具类(`default` 层)能覆盖 recipe(`recipes` 层)的默认值**;recipe 另外用 `:where()` 把特异性降到 0,作为双保险。
- 同一层内:覆盖靠源序加排序(更靠后者胜);`!`(important)优先级最高。
- 可选输出为原生 CSS `@layer`(`outputToCssLayers`)。

## 符号速查表

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `!` | 值后缀 = `!important`;`@` 后 = NOT |
| `@` | 选择器 / 条件标记:相对 `&`(隐含前导)的选择器片段,最右被样式;含伪类(名)、伪元素(`::`)、目标(`> _ + ~`)、任意(`[…]`)、媒体、关系;多个重复 `@`、恒 AND |
| `&` | 仅 `@[…]` 内、且**仅当不在选择器开头**(如祖先)才显式写;前导默认隐含 |
| `$` | 主题变量:值侧 = 引用 `var(--name)`;属性侧 = 定义 `--name` |
| `/` | 颜色后 = 透明度(0–100);其余 = CSS 字面(原值) |
| `{ ; }` | 多声明分组(`;` 分隔,`@cond` 分配到每条) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值 · 选择器) |

---

# 二、复用与组件层(Shortcuts / Recipes)

> 这是原子语言核心之上的扩展层;它不影响核心独立表达全部工具类。两层解决不同问题:**Shortcuts** 是扁平的工具串复用,**Recipes** 是结构化的组件样式。

## Shortcuts

在配置里定义,**编译成同名 class**(`.btn { …合并后的工具样式… }`),引用时就是类名,不引入新符号。

支持**静态**(名称 → 工具串)和**动态**(`[RegExp, fn]`,与动态规则一致)两种:

```ts
shortcuts: {
  btn: 'inline-flex align-items:center p:4 rounded:md',
  'btn-green': 'text-color:white bg-color:green-500',
}
// 或动态
shortcuts: [
  { btn: 'inline-flex align-items:center p:4 rounded:md' },
  [/^btn-(.*)$/, ([, c]) => `bg-color:${c}-04 text-color:${c}-12 p:2 rounded:md`],
]
```

要点:

- **编译成同名 class**(不是在元素上展开成原子类,也不是内联):`btn` → `.btn { … }`;其中带条件的工具(如 `bg-color:blue-600@hover`)会生成附加规则 `.btn:hover { … }`。
- **构建时解析**,输出到 `shortcuts` 层(-10);后定义优先;可以引用其他 shortcut。
- **`@cond` 作用于整个 shortcut class**:`btn@hover` → `.btn\@hover:hover { … }`,**而不是**分配到每条工具上。
- 和**分组 `{}`** 的区别:`{}` 是内联、无名、展开成单声明原子类;Shortcut 是命名 class、编译合并样式。

## Recipes

用于结构化组件样式(Button / Card / Tabs / Dialog …)。Recipe 是 **config-driven full-emit**:只要配置里定义了某个 recipe,就完整生成它的 `part` / `variant` / `compoundVariants` 全部 CSS,**不依赖源码扫描、不做按需裁剪**。理由是组件样式基本都会被用到,按需裁剪省下的体积有限,却要引入扫描和误裁兜底的复杂度,不划算;全量输出简单可预测,体积靠 gzip + HTTP 缓存摊薄。

### 定义

```ts
defineRecipe({
  name: 'button',
  part: {                                  // 部件 → 基础样式的映射;key 即 part
    root: 'inline-flex align-items:center justify-content:center gap:2 rounded:md',
    icon: 'flex-shrink:0 square:4',
    label: 'truncate',
  },
  variant: {                               // 对象映射 → 单数
    size: {                                // 跨多 part → 对象
      sm: { root: 'h:8 px:3 font-size:sm', icon: 'square:3' },
      md: { root: 'h:10 px:4 font-size:base', icon: 'square:4' },
    },
    tone: {                                // 只动 root → 字符串(= { root })
      primary: 'bg-color:blue-500 text-color:white bg-color:blue-600@hover',
      neutral: 'bg-color:slate-200 text-color:slate-950 bg-color:slate-300@hover',
    },
  },
  compoundVariants: [                       // { when 匹配, then 样式 }
    { when: { size: 'sm', tone: 'primary' }, then: 'gap:1.5' },
  ],
})
```

- **字符串简写**:凡是需要"`{ part: tokens }` 映射"的地方,**裸字符串等于 `{ root: <string> }`**;只动 root 时免写 `root:`;单 part 的 recipe 可整体省掉 part 键(`part: 'inline-flex px:2 …'`)。
- **命名反映形态**:单数是对象映射(`part` / `variant`),复数是数组(`compoundVariants`)。
- **不设 `defaultVariant`**:默认值由组件自身的 prop 默认值决定,recipe 只描述样式。
- **部件从 `part` 的 key 推断**,不单独列出;`compoundVariants` 每项形如 `{ when: 匹配, then: { part: tokens } }`。
- **variant 组名编译成 `data-<name>`**,但**禁用 `scope` / `part` / `state`** 三个名(会与结构属性 `data-scope`/`data-part` 及库的运行时 `data-state` 撞名)。

### CSS 产出:selector 与覆盖契约

每个 part 一组,采用**三段 selector** = `data-scope` + `data-part` + `data-*`,整体用 `:where()` 包裹(特异性归 0):

```css
:where([data-scope="button"][data-part="root"]) { … }                              /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }              /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … }  /* compound */
```

- **覆盖契约**:recipe 规则裹在 `:where()` 里(**特异性 0**),其默认值**让位于任何 class** —— utility、shortcut、用户传的 `className` 都能盖过它。
- **层级**:recipe 进 `recipes` 层(-5,低于 `default`);该层序只在开启原生 `@layer`(`outputToCssLayers`)时额外生效,否则一切以特异性为准。
- **排序**:既然都裹 `:where()`、特异性恒为 0,就只看源序;发射顺序固定为 **base → variant → compoundVariants**,因此得到 **compound > variant > base**。

### variant 与运行时 state 的分界

判断标准很简单:**这个值是不是组件以 prop 形式传进来的?**

- **是 → 设计 variant**(prop 驱动、封闭集合、需要类型)→ 放进 `variant` 字段。
- **否 → 运行时 state**(浏览器或库设置的,如 hover、`data-state=open`)→ **不进字段**,在 part 的 token 里用 `@` 条件写(`bg-color:slate-150@hover`、`bg-color:slate-200@data-[state=open]`)。

这样 `VariantProps` 只包含真正的 prop,不被库的运行时状态污染。

**复合组件**(如 Tabs)不需要新字段:多部件 → `part` 写成扁平 map;一个 variant 跨多部件 → 该 variant 的值写成 `{ part: tokens }`;嵌套不同组件靠各自的 `data-scope` 命名空间隔离;跨部件 / 父态驱动这个逃生口,可在某 part 的 token 用 `@[…]` 引用兄弟 `[data-part=…][data-state=…]`。

**响应式 variant 不做**:variant 值不随断点切换(否则 CSS 组合会爆炸);响应式请放进 token 内的 `@md`,或在组件层按条件切 prop。

### 消费契约:DOM 与命名

recipe 编译出的 CSS 靠下面这套 data 属性命中(**生成 `data-*` 的运行时 helper 不在当前范围**):

```txt
data-scope = 组件范围(button / card / tabs)
data-part  = 组件部件(root / icon / label / trigger / content)
data-*     = variant 或 state(data-size / data-tone / data-state)
```

用户覆盖样式:用 `className`(作用于 root)加每部件的 `classPart`。

---

# 三、编辑器智能(language-service / language-server)

遵循 *core 拥有机制、preset 拥有词汇、工具包消费二者* 的边界:智能本身是机制,LSP 协议只是一种传输,因此拆成两层。

- **`@teacss/language-service`** —— 框架无关的编辑器智能库,在 `TextDocument` 上提供语义 token、补全、hover(展示 token 的输出 CSS)、文档颜色、matched positions,**不依赖 LSP `Connection`**。它承载 token 分解 + preset 分类器(`tokenSegments`)、语义 token legend、color/css helper,以及上下文/配置管理。非 LSP 宿主(Web playground、构建期检查器、Monaco/CodeMirror)都能直接复用。
- **`@teacss/language-server`** —— 基于上面这个 service 的**薄 LSP 适配**:`server.ts` 负责 stdio/IPC 入口、能力注册和 watcher,每个能力只是薄薄一层 LSP 形状转换(`SemanticTokensBuilder`、`CompletionItem`)。

实现要点:

- **UnoCSS 式智能**重新落到 TeaCSS core/preset 与 TeaCSS 配置上(退掉 `unocss` 命名);配置命名空间用 `teacss`(`teacss.config` 文件、`teacss/*` 请求),`unocss` 仅作 fallback 别名。
- **Master-CSS 式 token 高亮**:用 LSP semantic tokens(`full`),把每个 token 按文法分解成 property、`:` 分隔、value(数值 vs 字符串)、`!` important、以及每个 `@cond`(整体作为一个 `decorator`)。高亮复用 core 的 `parseClassToken`,offset 始终对齐;只给 generator 确认过的 token 着色。
- 补全能力消费 `@teacss/autocomplete`(suggestion 引擎)。

---

# 四、测试与验证

"每个包都被有意义地测过"是仓库的一条**强制属性**:

- 每个 `packages-engine/*`、`packages-presets/*`、`packages-integrations/*` 包都有至少一个**行为测试** —— 构造真实的公共入口、断言真实输出(生成的 CSS、转换后的源、CLI 退出码/输出、LSP token),不允许 `expect(true)` 这类占位。
- **门禁 `scripts/check-tests.mjs`** 在 `bun test` 之前扫描所有包,任何包没有 `*.test.ts` 就失败并指名 —— 缺口不会再悄悄出现,绿色即证明整个工作区可用。
- `cli` / `vscode` 的冒烟测试针对构建产物(`bun run build` 之后才跑,缺 `dist/` 时跳过而非失败);`preset-icons` 用内联自定义集合离线测试,不引入 `@iconify-json`。
- 测试一律用 `bun:test`(从 `"bun:test"` import,`expect().toEqual()`),不用 vitest。

---

# 未来 / 未实现

以下方向尚未实现(原 v10 codebase-health 草案 + v1 待定项),保留为后续工作。前缀双射的两条语言方向决策(取消按值分派的重载前缀、取消并存的缩写别名)**已实现**,详见上文「前缀一一对应属性」与「一个属性一个前缀」两节。

**代码健康**(均为 behavior-preserving,各自独立、可单独发布与回退):

- **A. 拆解 `@teacss/core` 的 god-object** —— `generator.ts`(~945 行)和 `types.ts`(~1126 行)沿管线接缝(parse → resolve → match → layer → emit)拆成内聚模块,公共导出面不变。
- **B. 强化测试门禁** —— **「全部 skip / 空断言」检测已实现**:`check-tests.mjs` 现按包检出"无测试文件 / 无断言(无 `expect(` 与 `assert*(`)/ 全 skip/todo / 误提交 `.only`",而非只查文件存在。剩余可选项:是否再加一个轻量覆盖率信号。这是 v08「绿色应证明工作区可用」的收尾。
- **C. 打包正确性检查** —— CI 校验每个包"运行期 external 的 import 都已在依赖里声明",且 `types`/`exports` 的目标文件存在,把一类潜在发布 bug 变成显式失败。
- **D.(较轻)收敛 `export *` 的公共面泄漏** —— 为每个包显式定义 public entrypoint。

> 原「typed core seam」项已划除:复查确认 `@teacss/language-service` / `autocomplete` 不存在对 core 私有字段的 `@ts-expect-error` 穿透,无需处理。

**工具 / DX 待办**:

- ~~**歧义未输出要有反馈**~~(已作废)—— 随重载前缀全部移除而失去意义:不再有"格式有歧义就静默不产出"的分派,也就无需为它加诊断。

**语言 / 复用层待定**:

- **`@apply` / CSS 文件内用法** —— 在 `.css` 或 CSS-in-JS 里组合 token。
- **自定义条件 / 变体** —— 让使用者定义自己的 `@xxx`。
- **Recipes 运行时** —— `defineRecipe` 衍生出 props → `data-*` 的 helper 与 `VariantProps` 类型(目前只定义了 CSS 产出 + DOM 数据属性契约)。

> 性能优化暂不在列:目前没有性能预算或测量基线,无基线就提性能工作为时过早。若确实感到慢(大项目、watch 模式、编辑器延迟),应另起一个 measurement-first 的提案。
