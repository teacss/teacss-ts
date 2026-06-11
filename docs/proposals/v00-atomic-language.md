# TeaCSS v0 提案

## 状态

Draft。本文**只记录已确认的规则**;讨论中尚未定的想法不写入。

## 核心

一个 class token = **一条声明 + `!` + 一串 `@`**。

- 声明是 `property:value`,或无 `:` 的**裸关键字**(值-only,如 `flex`、`items-center`)—— `:` 只做属性/值分隔这一件事。
- **`@` 统管所有"相对 `&`(带类元素)的选择器 / 条件"** —— 伪类、伪元素、目标(子/后代/兄弟)、关系、媒体、任意选择器,全是同一回事;可叠多个,恒 AND,**最右元素被样式**。
- 跨声明能力:**分组 `{}`**(局部 DRY)。复用 / 组件层(**Shortcuts**、**Recipes**)见 v1(`v01-shortcuts-recipes.md`)。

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

`@` 后的具名条件**沿用 Tailwind 变体名**;选择器构件(`. # :: > _ + ~ [`)按上表分流。多条件**重复 `@`**,否定用前缀 `!`。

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

**与 Tailwind 的差异**:

- **`not-*`** → 条件前缀 `!`(`@!disabled`),不另造。
- **`*` / `**`** → 目标 `@>*` / `@_*`。
- **伪元素**用 `@::after`(不是 Tailwind 的 `before:`,也不是独立 `::` 槽)。
- **容器查询**用 `@container-*` 前缀,区分视口的裸 `@sm`。

## 值

1. **数值默认用原值;scale 由 rule 启用。** 默认 `value` 原样输出,**不自动补单位**(`w:50` → `width:50`)。若属性 rule 启用 scale,则 `4` = `1rem`(1 步 = `0.25rem`,`n` → `n × 0.25rem`),如 `p:4` → `padding:1rem`、`m:2` → `0.5rem`;需要 scale 的属性(如 `w`)在其 rule 里声明。

2. **调色板颜色必须带色阶 `01`–`12`(两位零填充)。** 只提供 `red` / `blue` / `slate` 这类**具名色**(各 12 档),**不内置语义色**(`primary`/`surface` 等由使用者自行用 shortcut 或变量组织)。`bg:red-06`、`c:slate-12` → 查调色板(`var(--color-red-06)`)。**不带色阶的裸名 = CSS 原始值**(即值规则 1):`c:red` → `color:red`、`currentColor`、`transparent`、`#fff` 原样输出。任意自定义 CSS 变量经 `$` 逐字引用(`c:$color-card`,见规则 5)。

3. **`/`:颜色后表透明度,其余原样。** 颜色后 `/`(0–100)= 透明度(`bg:red-06/50` = 50% 不透明度);其他位置 `/` **语法层默认原样保留为 CSS 字面**(`aspect:16/9` → `aspect-ratio:16/9`、`grid-row:1/3`、`16px/1.5`),即 **`/` 不是全局分数操作符**。但**属性 rule 可自行解释其值** —— 如 `w` rule 把 `w:1/2` 解析为 `width:50%`(分数是 preset/rule 行为,非语法符号)。值侧 `/` 与条件侧关系 label 的 `/` 靠 `@` 边界区分。

4. **负值写在值里:`m:-4`**(= `margin:-1rem`)。负号属于值;**不支持** `-m:4`(属性侧不带符号),与 `property:value` 分离一致。

5. **主题变量用 `$`(逐字引用 / 定义,靠位置区分)。**
   - **值侧 = 逐字引用**(写变量**全名**):`m:$gap` → `margin:var(--gap)`、`c:$color-card-red` → `color:var(--color-card-red)`。`$` **不做命名空间映射**;要用调色板色走短写 `bg:red-06`(规则 2),两条路径独立。
   - **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`;可带条件,如 `$size:2.5rem@dark`(暗色下定义该变量)。
   - 组合模式条件即得"该模式下的变量值":`m:$gap@dark`(暗)、`m:$gap@light`(亮)。CSS 变量按模式级联,各模式作用域内 `$gap` 自动解析为该模式的值;不带模式则跟随当前模式。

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

- **token = CSS 变量**(Tailwind v4 式):每个 token 编译成命名空间 CSS 变量(`--color-red-06`、`--spacing`、`--radius-md`、`--breakpoint-sm` …),由属性 rule 驱动工具(`bg:red-06` → `var(--color-red-06)`)。**`$` 为逐字引用**(写变量全名,如 `$color-red-06` → `var(--color-red-06)`、`$gap` → `var(--gap)`);它与调色板短写 `name-NN` 是两条独立路径,不互相映射。
- **合并默认,所有类别一致**:`theme` 与默认主题**深合并**(含 breakpoints,不像 UnoCSS 给它开特例);整类替换用显式重置(`{ $reset: true, … }`)。
- **模式(Master 式)**:`theme.colors` 是**默认模式(`defaultMode`)的色板**;`modes` 只声明**非默认模式**的颜色覆盖(如 `dark`,**同样带色阶 01–12**),默认模式不必在 `modes` 里重复。编译成 `:root` + `@media (prefers-color-scheme)` / `.类名` 覆盖对应 CSS 变量;`modeTrigger: 'media' | 'class'` 控制触发。模式感知 `$var` / 颜色因此随模式自动切换。
- **scale**:`spacing` 单基数派生间距(`4 = 1rem`);颜色色阶 `01`–`12`。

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
- rule 可返回**多条声明**(对象多键)、二维数组(浏览器 fallback)、改选择器(子元素如 `space-x`)、或**整段 raw CSS**(如 `@keyframes`、`sr-only` 机制块);token 的 `@cond` / `!` 作用于该 rule 的**整段输出**。
- 后定义的 rule 优先级更高;相同 CSS body 的 token 自动合并;动态规则组内按字母序排。
- **别名(`p`/`bg`)、是否启用 scale、调色板映射、断点 token 等都在 rule / preset 里定义**,不属于本文语法。

## 简写属性策略(不做 CSS 简写 / 不支持任意值简写)

**决策**:CSS 的**简写属性**——`font`、`grid`(含 `grid-template`、`grid-template-areas`)、`background`、`mask`、`text` 相关简写(如 `text-decoration` 简写)等——**不提供对应工具类,也不支持 `[…]` 任意值简写**(即不做 `font:[…]`、`grid:[…]`、`grid-template:[…]`、`text:[…]` 之类的「整段简写值」入口)。**一律不做,无例外。** 提供的是各自的 longhand(`grid-template-columns:`/`grid-template-rows:` 等)。

**理由**:

- TeaCSS 走 **longhand 路线**:每个子属性各有自己的原子类(`font-size:` / `font-weight:` / `font-family:` / `line-height:`、`grid-template-columns:` / `grid-auto-flow:` 等)。简写要表达的组合,用**多个 longhand 类**叠加即可,语义更清晰。
- longhand 拆分天然**可组合**:响应式 / 状态 / 条件(`@md`、`@hover`)能分别作用在各 longhand 上;一个整段简写值无法这样拆。
- 简写值里塞多个子值还要靠 `_`→空格 的任意值拼接,**可读性差、易错**,与原子类的初衷相悖。

**例外/出路**:

- 确需一次性写多值的子属性,用**该 longhand 的任意值**(`grid-template-columns:[repeat(3,1fr)]`、`background-position:[…]`),而非顶层简写。
- 极少数真要写完整简写串的场景,在自定义 CSS / `@apply` 里写,不进原子类词汇。

**已实现的「带轴/带向」复合不属此列**(它们是 longhand 的可叠加分量,非 CSS 简写属性):`translate`/`scale`(`--T-*-x/y/z`)、`rotate`+`skew`(共享 transform 链)、`filter`/`backdrop-filter`、`box-shadow`/`ring`、渐变引擎、`animate:[a,b]`(命名动画合并)等 —— 这些是 TeaCSS 自有的可叠加机制,不是把 CSS 简写串塞进 `[…]`。

## 重载前缀与歧义分派

部分缩写前缀是**重载**的:同一个前缀按值分派到不同 CSS 属性。例如 `text:`(对齐枚举 / 颜色)、`decoration:`(line / style / color / thickness)、`bg:`(位置 / 背景色)。

**原则:重载前缀只分派"格式明确"的值** —— 即仅凭值的书写格式就能唯一判定目标属性的值。凡是无法从格式判定类型的值,重载前缀一律**不输出**,必须改用对应的**全称前缀**。

以 `bg:`(颜色 vs 位置)为例:

| 值的格式 | 判定 | `bg:` 的结果 |
| --- | --- | --- |
| 位置关键字 `center` / `top-left` | 明确(位置) | → `background-position` |
| 带单位 `<length-percentage>` `50%` / `10px` | 明确(位置) | → `background-position` |
| 调色板 `red-09`、命名 `red`、hex `#fff`、`current` | 明确(颜色) | → `background-color` |
| 全局关键字 `inherit` / `initial` / `unset` / … | **歧义**(对两者都合法) | 无输出 → 用 `bg-color:` / `bg-position:` |
| css 变量 `$x`(含 `$x/50`、`$x,fallback`) | **歧义**(变量不携带类型) | 无输出 → 用全称前缀 |
| 任意值 `[…]` | **歧义**(括号内容任意) | 无输出 → 用全称前缀 |

要点:

- 静态枚举(关键字)走静态 map,天然优先于动态兜底;`<length-percentage>` 由词法(数字 + 单位)判定。
- "明确"只看值的**词法格式**,不解析括号 / 变量内部内容。
- **全称前缀**(`bg-color:` / `bg-position:` / `text-align:` / `text-color:` / …)处理全部值,**包含**歧义格式;它们是消歧的唯一出口。
- 该原则适用于所有重载前缀,目的是避免"猜错属性"而产生非预期 CSS:与其默认猜一个,不如不输出、强制写清楚。
- 同理 `ring:` / `inset-ring:`(概念上跨"宽度 / 颜色"两类):缩写只收**明确的裸数字宽度**;`$var`/`[…]`(无法判定宽或色)→ 无输出,改用全称 `ring-width:`/`ring-color:`(resp. `inset-ring-width:`/`inset-ring-color:`)。而 `ring-offset:`(只表宽度、不跨类)无歧义,正常收 `$var`/`[…]`。
- `shadow:`(阴影值 vs 颜色)、`object:`(fit vs position)、`list-style:`(position vs type)、`stroke:`(SVG 宽度 vs 描边色)同此原则:缩写只分发明确值,歧义走全称(`box-shadow:`/`shadow-color:`、`object-fit:`/`object-position:`、`list-style-*:`、`stroke-width:`/`stroke-color:`)。
- `border:` 及方向式 `border-<dir>:`(宽度 vs 颜色 vs 风格)同此原则:数字/spacing → `border*-width`,风格关键字(`solid`/`dashed`/…)→ `border*-style`,明确颜色 → `border*-color`;`$var`/`[…]`/全局歧义 → 不分派,用全称 `border(-<dir>)-width:`/`-color:`/`-style:`。方向式与 `border:` 完全镜像(`border-t:2`→宽度、`border-t:red`→颜色、`border-t:solid`→风格)。
- `divide-x:`/`divide-y:`(子元素分隔边框,宽度 vs 颜色 vs 线型)同 `border-<dir>:`:数字 → 轴边 `border-*-width`,线型 → 轴边 `border-*-style`,明确颜色 → 轴边 `border-*-color`(x=左右、y=上下);歧义 → 不分派,用 `divide-x-width:`(轴宽度兜底)/ `divide-color:` / `divide-style:`(后两者作用于全边)。
- `outline:`(宽度 vs 颜色 vs 线型)同 `border:`:数字/`thin|medium|thick` → `outline-width`,线型关键字 → `outline-style`,明确颜色 → `outline-color`;`auto`(型与色共有)、`invert`、`$var`/`[…]`/全局歧义 → 不分派,用全称 `outline-width:`/`outline-color:`/`outline-style:`。
- `scrollbar:`(滚动条宽度 vs thumb 颜色)同此原则:宽度关键字 `auto`/`thin`/`none` → `scrollbar-width`,明确颜色(hex / 调色板 `name-NN` / 颜色函数 / `current` / CSS 命名色 `red`/`transparent`,可带 `/NN`)→ `scrollbar-color`;非颜色 ident(`gutter` 关键字 `stable`、未知词 `foobar`)、`$var`/`[…]`/全局一律不分派,改用全称 `scrollbar-width:`/`scrollbar-color:`(颜色的 `auto` 用 `scrollbar-color:auto`)。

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
