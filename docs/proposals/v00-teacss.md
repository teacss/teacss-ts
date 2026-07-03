# TeaCSS — 语言与设计总览

TeaCSS 是一套**冒号语法**的原子化 CSS 工具集:每个 class 读起来就是一条 CSS 声明,所有状态、响应式、关系、任意选择器都挂在同一根 `@` 条件轴上。

```txt
p:4                     间距 scale 的 padding
bg-color:red-500        调色板取色的背景色
bg-color:red-500@hover  相对当前元素的条件
p:4@md                  响应式条件
{p:4;text-color:red-500}@hover   局部分组
```

它和 Tailwind 这类工具最大的不同,是一条贯穿始终的设计准则——下面先讲这条准则,再展开整套语言。

> 本文是 TeaCSS 当前语言与设计的总览(对应内部 `v0` 记录)。还在 1.0 之前、语法仍可能调整;文末「路线图」列出在做和待做的方向。

## 第一准则:LLM 友好

> **TeaCSS 的首要受众是大模型。一切语言与设计取舍,以"对 LLM 友好"为第一基准 —— 可预测性(clarity)优先于简短(brevity)。**

这是评判任何调整的最高准则:当便利性、简短、或对其他工具的肌肉记忆与"模型能否零推理地预测输出"冲突时,**一律让位于可预测性**。

具体表现为:

- **前缀 ↔ 属性一一对应(双射)**:不按值的书写格式把一个前缀分派到多个属性,也不为同一属性提供多个缩写别名。见下文「前缀 ↔ 属性双射」一节。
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

本文分五部分:

1. [原子语言核心](#一原子语言核心) —— token 形态、条件、值、配置(CSS 入口)、主题、规则、层级。
2. [Shortcuts](#二shortcuts复用层) —— 复用层:Shortcuts(编译成同名 class)、`@apply`、运行期合并 `cn`。
3. [编辑器智能](#三编辑器智能language-service--language-server) —— 语言服务与 LSP。
4. [性能与体积](#四性能与体积) —— 与 Tailwind 的实测对比。
5. [路线图](#五路线图) —— 在做与待做的方向。

---

# 一、原子语言核心

## Token 形态

整体形态 ——从左到右是**"主体 → 修饰"**,token 内部**不含空格**,`[]`/`()` 不嵌套:

```txt
(property:value | keyword)[!](@cond)*
```

- **声明** = `property:value`(如 `p:4`),或一个没有 `:` 的**裸关键字**(只有值、没有属性,由静态规则解析,如 `flex`、`hidden`、`truncate`)。冒号只做一件事:分隔属性和值。一条规则可输出多条声明、甚至整段机制 CSS(`truncate`、`sr-only`)。
- **`!` = `!important`**,紧跟值后(`bg-color:red!`)。
- **`@` 统管一切"相对当前元素的选择器与条件"** —— 伪类、伪元素、目标子/后代/兄弟、关系、媒体查询、任意选择器,语法上都是同一回事;可叠加**多个**,语义恒为 AND,**最右边的元素就是被样式化的那个**。
- **跨声明的复用**:同一元素上的多条声明可用**分组 `{}`** 就地合并(局部 DRY)。更高层的复用(**Shortcuts**)见第二部分。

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
| 关系 | `@group-hover` `@group-hover/card` `@peer-checked` `@group-has-[…]` `@in-focus` · `@group-aria-checked` `@peer-aria-[…]` `@group-data-active` `@in-aria-*`(group/peer/in 接 aria/data) |
| 属性 | `@aria-checked` `@aria-[…]` `@data-active` `@data-[size=large]` |
| 方向 | `@rtl` `@ltr` |
| 媒体·特性 | `@dark` `@light` `@motion-reduce` `@motion-safe` `@contrast-more` `@contrast-less` `@forced-colors` `@portrait` `@landscape` `@print` `@starting` |
| 媒体·OS / 输入 / 其它 | `@os-dark` `@os-light`(永远 OS 媒体查询,区别于 class 触发的 `@dark`/`@light`) · `@transparency-safe` `@transparency-reduce` · `@pointer-coarse` `@pointer-fine` `@pointer-none` `@any-pointer-fine` `@any-pointer-coarse` `@any-pointer-none` · `@touch` `@stylus` · `@inverted-colors` `@noscript`(`scripting: none`) |
| at-rule | `@media(...)` `@supports(...)` `@container(...)` |
| 任意选择器 | `@[>li.active]`、`@[.parent_&]`(`&` 隐含前导,非开头才写) |

几条约定:**否定**用条件前缀 `!`(`@!disabled` → `:not(:disabled)`;**也否定 at-rule**:`@!forced-colors` → `@media not (…)`、`@!supports(…)` → `@supports not (…)`),不另造 `not-*` 前缀;**通配目标**写 `@>*` / `@_*`;**伪元素**写 `@::after`;**容器查询**用 `@container-*` 前缀,以区别于指代视口的裸 `@sm`。

## 值

值侧有六条规则,决定数字、颜色、变量等如何被解释。

**1. 数字默认原样输出,scale 由规则按需启用。** 默认情况下值原样输出、**不自动补单位**(`w:50` → `width:50`)。如果某个属性规则启用了 scale,则 scale 值展开为 `calc(var(--spacing) * n)`(`--spacing` 默认 `0.25rem`,故 `4` 即 `1rem`):`p:4` → `padding:calc(var(--spacing) * 4)`、`m:2` → `margin:calc(var(--spacing) * 2)`;改 `--spacing`(`@custom`)即整体缩放。哪些属性走 scale,由各自的规则声明。

**2. 调色板颜色必须带色阶 `100…950`(语义编号)。** 只提供 `red` / `blue` / `slate` 这类**具名色**(每色 12 档:`100 150 200 300 400 500 600 700 800 850 900 950`,号段直接编码用途——100/150 背景、200/300/400 交互、500/600/700 边框、800/850 实底、900/950 文字;`150`/`850` 为两个半档),**不内置语义色**(`primary`/`surface` 等由使用者用 shortcut 或变量自行组织)。`bg-color:red-500`、`text-color:slate-950` 会去查调色板(`var(--color-red-500)`)。**不带色阶的裸名当作 CSS 原始值**:`text-color:red`、`currentColor`、`transparent`、`#fff` 原样输出。任意自定义 CSS 变量用 `$` 逐字引用(`text-color:$color-card`,见规则 5)。

**3. `/` 在颜色后表示透明度,其余位置原样保留。** 颜色后接 `/`(0–100)是透明度:`bg-color:red-500/50` 即 50% 不透明度。其他位置的 `/` 不是特殊符号:规则的值处理器接受时字面保留(`aspect-ratio:16/9` → `aspect-ratio:16/9`),不接受裸 `/` 的走任意值 `[]`(`grid-row:[1/3]`)—— 也就是说 **`/` 不是全局的分数操作符**。不过**属性规则可以自行解释它**:比如 `w` 规则把 `w:1/2` 解析为 `width:50%`(分数是 preset/规则的行为,不是语法符号)。

**4. 负值写在值里:`m:-4`**(→ `margin:calc(var(--spacing) * -4)`,即 `-1rem`)。负号属于值;**不支持** `-m:4`(属性侧不带符号)。

**5. 主题变量用 `$`,引用与定义靠位置区分。**

- **值侧 = 引用**(写变量全名):`m:$gap` → `margin:var(--gap)`、`text-color:$color-card-red` → `color:var(--color-card-red)`。可用 `|` 写 CSS var fallback:`m:$gap|1rem` → `margin:var(--gap, 1rem)`、`bg-color:$ink|red` → `background-color:var(--ink, red)`。`$` **不做命名空间映射**;要用调色板色请走短写 `bg-color:red-500`(规则 2),两条路径互相独立。
- **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`,也可带条件,如 `$size:2.5rem@dark`。
- 配合模式条件即得"该模式下的变量值":`m:$gap@dark`、`m:$gap@light`。CSS 变量按模式级联。
- `|` 只在 `$name|fallback` 内有 fallback 语义,不是全局分隔符、OR 符号或空格替代。旧的 `$name,fallback` 不再表示 fallback;复杂 CSS 原文继续用 `[]`,如 `p:[var(--gap,_calc(1rem_+_2px))]`。

**6. 多值只能走 `[]`,没有裸多值。** 多值 shorthand 用 `[]` 配合 `_`(原文区):`m:[1rem_2rem]`、`border:[1px_solid_red]`;**不支持裸多值**(如 `m:4 8`)。`[]` 内按原文处理,scale 不生效,需写明单位。

## 配置:CSS 入口

app 的全部配置在 CSS 入口文件(构建工具处理的那个 `index.css`),**没有 `teacss.config.ts`** —— CSS 入口是唯一配置源,所有集成(rsbuild / LSP / cli / postcss / vite / astro)都经 `@teacss/config` 从它解析:

```css
@preset "@teacss/preset-standard";          /* 选 preset(JS);必须显式声明,无隐含默认 */
@source "./src/**/*.{ts,tsx}";              /* 扫描内容(! 前缀排除) */
@custom { --color-brand-500: #0f766e; }     /* 主题:原生 CSS 自定义属性,见下 */
@teacss;                                     /* 占位符 → 生成的工具类 */
```

几条要点:

- **入口必须声明 `@preset`** —— 没有隐含默认 preset。缺 `@preset` 时不生成任何工具类,构建 / 加载期告警提示补上。`@teacss/config`(引擎层解析器)只认 preset 的**包名**、按项目 `node_modules` 解析,本身不依赖任何具体 preset(engine 不反向依赖 presets)。
- **入口发现 = package 覆盖 + 分层约定**:`package.json` 的 `"teacss": { "entry": "…" }` 显式入口优先;没有显式入口时,按序找 `./index.css` → `./src/index.css`。都没命中 → 空配置。
- **指令职责**:`@preset` 选 preset(裸包名 / 相对路径,基准 = 入口目录)、`@source` 配扫描内容(`!` 前缀排除)、`@custom {}` 写主题(见下)、`@teacss;` 是生成产物的占位符;原生 `@import` 保持 CSS 语义透传。
- **app 层不可加 rule** —— 规则 / 变体 / preset 选项是 preset 作者的事(JS);app 只写 CSS(数据层)。`defineConfig` / `createGenerator` 保留给 preset 包内部与编程式使用。

## 主题(Theme)

app 在 CSS 入口用 **`@custom {}`** 定义 / 覆盖主题——块内是**原生 CSS 自定义属性**,变量名即引擎内部 token 名,按前缀注册进对应命名空间(`--color-brand-500` → 调色板 `brand`,使 `bg-color:brand-500` 命中 `var(--color-brand-500)`):

```css
@custom {
  --color-brand-500: #0f766e;             /* 新增 / 覆盖调色板档位(step ∈ 100…950) */
  --spacing: 0.25rem;                     /* 覆盖间距基数(裸前缀 = DEFAULT) */
  --radius-1x: 0.5rem;
  --font-family-sans: "Inter", sans-serif;
}
@custom dark { --color-slate-500: #94a3b8; }   /* 模式覆盖 → .dark(class 触发) */
```

preset 的**默认** theme 仍是 JS 对象(preset 作者维护),`@custom` 与之深合并:

```ts
{ colors: { red: { '100': '…', '950': '…' } }, spacing: { DEFAULT: '0.25rem' }, modes: { dark: { … } }, … }
```

几条要点:

- **token 即 CSS 变量**:每个 token 是带命名空间的 CSS 变量(`--color-red-500`、`--spacing`、`--radius-1x`、`--font-family-sans` …),`bg-color:red-500` → `var(--color-red-500)`。`@custom` 写的名字**就是**这个变量名(不做命名映射);theme 键的 camelCase 在 JS 侧生成时转 kebab(`fontFamily` → `--font-family-*`)。
- **模式**:默认值无模式(`:root`);`@custom <mode> {}` 把覆盖发到模式选择器(`dark` / `light` → preset 默认 `.dark` / `.light`,可经 preset 的 `modeSelectors` 改,class 触发)。OS 跟随用原生 `@media (prefers-color-scheme)`。
- **未注册 / 非法**:`@custom` 里前缀不属任何命名空间(或 color 非法档)→ 照发 `:root` var 但**不注册** + LSP 提示。
- **scale**:`spacing` 单基数派生间距(`4 = 1rem`);颜色按 `100…950` 语义色阶。

## 规则(Rules)

> **规则是 preset 作者的机制(JS)** —— **app 层不可加 rule**(app 配置在 CSS 入口,见上)。下面的 `rules` 形态供 preset / 编程式使用。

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

> **分组**:`rules/*.ts` 源码按 **28 个对齐 CSS 规范模块的分组**组织——一组一文件;`gallery-parity` 测试逐 class 校验词汇表与规则输出一致。`rules/index.ts` 的聚合顺序:variable · spacing · sizing · positioning · flexbox · grid · alignments · layout · containment · fonts · typography · text · counters · backgrounds · borders · shadows · filters · compositing · masking · transforms · transitions · animations · scrolling · tables · interactivity · svg · rendering · a11y。Storybook 画廊的词汇数据仍按这些 category 生成,但侧边栏把 `variable` 放在 `bases/variable`;画廊侧边栏与各属性页的排序独立维护(由 storySort 与各 `*.stories.tsx` 的 export 顺序控制,同样按 CSS 亲和度成组、非字母序),与聚合顺序未必逐项一致。

> **Storybook 属性页格式**:所有 `standard/<group>` 属性页使用同一教学结构——标题区(含可用的 W3C/CSSWG 链接) → 默认展开的 `Core examples` → 默认收起的 `Token reference`。`propRender` 从 generated vocab 注入完整 reference,确保每个生成 token 都以 `data-token` 出现在 reference 中;手写 demo 只负责核心示例,需要特殊分组或文案时通过共享 `DemoCanvas` 定制 examples/reference note 与 reference 内容。`condition`/`responsive` 等 bases 手写页也套同一结构。视觉上依赖 `currentColor`、主题变量和 Storybook `theme` global 适配 light/dark,避免把解释性正文染成 accent。此格式对应 v00.54-standard-story-format,已于 2026-07-03 同意。

## 简写属性策略:走 longhand,不做 CSS 简写

**决策**:CSS 的**简写属性**(`font`、`grid`、`background`、`mask`、`text-decoration`、`list-style` 简写等)**既不提供工具类,也不支持 `[…]` 任意值简写**(即不做 `font:[…]`、`grid:[…]` 这类"整段简写值"入口)。提供的是各自的 longhand(`grid-template-columns:`、`bg-color:`、`list-style-type:` 等)。

> **例外:** 只有 `border` / `outline` 保留为前缀,且**常用路径不发简写** —— 用 `--T` 默认变量 + longhand 组合,原始 `border:[…]` 简写仅作显式逃生口。其它简写(`background`、`list-style`)一律走 longhand(`bg-color:`/`bg-position:`、`list-style-type:`/`list-style-position:` …):这些 CSS 简写会**重置兄弟 longhand**、又无组合收益,留着违反可预测性。

> **`animation:` 同此模型(裸值取主题、`[…]` 走 raw)。** `animation:<name>` 从 `theme.animation` 解析 shorthand + 按需发 `@keyframes`,`animation:none` 复位,`animation:[…]` / `$var` 是 raw shorthand 逃生口(逐字,不展开主题/不发 keyframes)—— 和 `p:4`(scale)对 `p:[16px]`(任意)同构,纯按词法分派、不按值猜。早期的动词前缀 `animate:` 已并入 `animation:`(裸值/`[…]` 已把"具名 vs 逐字"分清,动词无需独立存在);无裸 raw shorthand,自定义动画走 `[…]` 或 `animation-*` longhand + `keyframes:<name>`。

**为什么**:longhand 拆开后天然**可组合** —— 响应式 / 状态 / 条件能分别作用在每个子属性上,语义更清晰;而一个整段简写值无法这样拆,再加上 `_`→空格 的拼接,可读性差、易出错。

**真要写整段时的出路**:用对应 longhand 的任意值(`grid-template-columns:[repeat(3,1fr)]`),或者干脆在自定义 CSS / `@apply` 里写。

**注意**:「带轴/带向」复合**不属于** CSS 简写——它们是 longhand 的**可叠加分量**,属 TeaCSS 自有机制:`translate`/`scale`(`--T-*-x/y/z`)、`rotate`+`skew`(共享 transform 链)、`filter`/`backdrop-filter`、`box-shadow`/`ring`,以及三套同构的渐变引擎——**背景**(`bg-linear`/`bg-from`…→ `background-image`)、**遮罩**(`mask-linear`…→ `mask-image`)、**边框**(`border-linear`/`border-from`…→ `border-image-source`)。每套渐变引擎都用各自独立的分量变量(`--T-bg-gradient-*` / `--T-mask-*` / `--T-border-gradient-*`)而非单一首段变量,故可叠加、互不干扰、同元素共存。

## 前缀 ↔ 属性双射

> 第一准则的核心落地,两条对偶规则:每个前缀只对应一个属性(**无按值重载**),每个属性只有一个前缀(**无并存缩写**)—— 模型对任一属性只有一种写法、零推理即可预测输出。

### 无按值分派重载

一个前缀只对应一个属性;颜色 / 对齐 / 尺寸等不按值的书写格式分派到不同 CSS 属性。每个属性族走各自的 longhand:

- **text**:`text-align:` / `text-transform:` / `text-wrap:` / `text-orientation:` / `text-overflow:` / `text-color:`。
- **background**:`bg-color:` / `bg-position:` / `bg-size:` …
- **border / outline**:`border-width:` / `border-style:` / `border-color:`(+ 方向式)/ `outline-*` 同;裸 `border` / `outline` 默认可见,`border:[…]` 为整段逃生口。
- **shadow / ring**:`box-shadow:` / `inset-shadow:` / `text-shadow:`(值)配各自 `*-color:`;裸 `ring` / `inset-ring` 保留,`ring-width:` / `ring-color:` 拆分。
- **其它**:`object-fit:` / `list-style-type:` / `stroke-width:` / `scrollbar-width:` / `divide-*-width:` / `decoration-line:` … 各走 longhand(裸 `divide-x` / `divide-y` 保留)。

颜色检测复用 `helpers/color.ts` 的 `cssNamedColors` + `isDefiniteColor`,因此 `bg-color:$x`、`bg-color:[…]` 这类带变量 / 任意值的写法照常输出。

### 无并存缩写

同一属性只有一个前缀,不提供并存的缩写别名 —— 对任一属性只有一种写法,既不在多个同义前缀间选,也不必知道它们等价。

**命名策略:curated「最清晰好记者胜」**(逐属性挑最清晰、最可预测的那个,删另一个;不机械取最长):

- **删晦涩截断、留全称**:`line-h`→`line-height:`、`lsp`→`letter-spacing:`、`fwt`→`font-weight:`、`justify-c`→`justify-content:`、`align-i`→`align-items:`、`bsp`→`border-spacing:` …
- **清晰短名可作规范名、删较长同义名**:`vis`(visibility)、`z`(z-index)、`snap-*`(scroll-snap-*)、`backface-vis`、`content-vis`、`animation-fill`/`-play`/`-timing`/`-iteration` …(`display` / `isolation` / `mix-blend-mode` 等本身已够清晰、且无歧义短名的属性,直接用全名前缀 `display:` / `isolation:` / `mix-blend-mode:`,不在此列)
- **取中间名**(比真实全称短、比裸名明确):`transition-timing`(← transition-timing-function)、`animation-iteration`(← animation-iteration-count)、`box-decoration`(← box-decoration-break)。
- **颜色族统一 `-color` 后缀**(连 SVG paint):`accent-color` / `caret-color` / `fill-color` / `stroke-color`,与 `text-color:` / `bg-color:` / `fill-opacity:` 一致。
- **font longhand 保留真实 CSS 全称**:`font-variant-numeric:` / `font-variant-east-asian:` 等(`font-feature-settings` 例外,用短名 `font-feature:`)。
- **归属判据**:去掉家族前缀后裸短名是否仍独特?泛词(`grow`/`duration`/`auto-columns`)留家族全称(`flex-grow`/`transition-duration`/`grid-auto-columns`);仍独特的(如 `snap`)可留短。

**保留**:单一形态、本就无并存别名的短前缀(`p`/`m`/`w`/`h`/`gap`/`square`/`inset`/`order` …)作为该属性的唯一规范名,不改全称。完整逐对清单见 `vocabulary.md`。

## 层级与覆盖

输出按层(layer)排序,数字越大越靠后、优先级越高:

```ts
layers: {
  imports: -200,     // @import
  properties: -150,  // @property
  preflights: -100,  // reset / base
  shortcuts: -10,
  dynamic: -1,       // 动态 rule
  default: 0,        // 静态 / 默认工具
}
```

- 输出按 layer 升序;覆盖优先级因此是 **default > dynamic > shortcuts > preflights**。
- 同一层内:覆盖靠源序加排序(更靠后者胜);`!`(important)优先级最高。
- 可选输出为原生 CSS `@layer`(`outputToCssLayers`)。

## 符号速查表

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `!` | 值后缀 = `!important`;`@` 后 = NOT |
| `@` | 选择器 / 条件标记:相对 `&`(隐含前导)的选择器片段,最右被样式;含伪类(名)、伪元素(`::`)、目标(`> _ + ~`)、任意(`[…]`)、媒体、关系;多个重复 `@`、恒 AND |
| `&` | 仅 `@[…]` 内、且**仅当不在选择器开头**(如祖先)才显式写;前导默认隐含 |
| `$` | 主题变量:值侧 = 引用 `var(--name)` / `var(--name, fallback)`(`$name|fallback`);属性侧 = 定义 `--name` |
| `|` | 仅在 `$name|fallback` 内表示 CSS var fallback 分隔;不是通用 token 分隔符 |
| `/` | 颜色后 = 透明度(0–100);其余 = CSS 字面(原值) |
| `{ ; }` | 多声明分组(`;` 分隔,`@cond` 分配到每条) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值 · 选择器) |

---

# 二、Shortcuts(复用层)

> 原子语言核心之上的复用层 —— 把一串工具复用为一个命名 class。它不影响核心独立表达全部工具类。

在配置里定义,**编译成同名 class**(`.btn { …合并后的工具样式… }`),引用时就是类名,不引入新符号。

支持**静态**(名称 → 工具串)和**动态**(`[RegExp, fn]`,与动态规则一致)两种:

```ts
shortcuts: {
  btn: 'inline-flex align-items:center p:4 rounded:2x',
  'btn-green': 'text-color:white bg-color:green-500',
}
// 或动态
shortcuts: [
  { btn: 'inline-flex align-items:center p:4 rounded:2x' },
  [/^btn-(.*)$/, ([, c]) => `bg-color:${c}-04 text-color:${c}-12 p:2 rounded:2x`],
]
```

要点:

- **编译成同名 class**(不是在元素上展开成原子类,也不是内联):`btn` → `.btn { … }`;其中带条件的工具(如 `bg-color:blue-600@hover`)会生成附加规则 `.btn:hover { … }`。
- **构建时解析**,输出到 `shortcuts` 层(-10);后定义优先;可以引用其他 shortcut。
- **`@cond` 作用于整个 shortcut class**:`btn@hover` → `.btn\@hover:hover { … }`,**而不是**分配到每条工具上。
- 和**分组 `{}`** 的区别:`{}` 是内联、无名、展开成单声明原子类;Shortcut 是命名 class、编译合并样式。

## `@apply` —— 在任意 `.css` 里就地内联

在**任意 `.css`** 规则里写 `@apply <tokens>;`,把这些 token 解析出的声明**就地内联**进该规则(区别于 Shortcut 的「编译成具名 class」):

```css
.btn { @apply inline-flex p:4 rounded:2x bg-color:red-500; }
/* → .btn{ display:inline-flex; padding:calc(var(--spacing)*4); border-radius:…; background-color:var(--color-red-500); } */
```

- **带条件**:条件 token 改发宿主作用域的兄弟规则 —— `@apply p:4@hover` → `.btn:hover{…}`,`@apply m:2@md` → `@media{ .btn{…} }`;同一 `@apply` 里普通 token 内联、条件 token 拆出。同遍处理 `@screen` / `theme()` / `icon()`。
- **作用范围**:默认每个 `.css`(含 `.module.css`、`?inline`),无相关指令的文件快速跳过、零改动;rsbuild 可 `apply:false` / `apply:{test}` 调,vite/cli 默认开。
- **约定入口先生成**:内联只产声明,引用的主题 var 由入口 preflight 提供。
- 机制层在 `@teacss/directives`(css-tree,build-only,排除出 LSP bundle),各构建集成(rsbuild/vite/cli;astro 经 vite)默认接入;与 `@teacss/postcss` 输出一致(一致性测试兜底)。**CSS-in-JS 暂不支持**。

## 类名合并:`cn`

组件复用里常见的一幕:组件自带一组 class,调用方再传一组覆盖它。`cn` 像 `clsx` 一样**拆分拼接**条件式类名,再**语义合并**——同属性后写覆盖先写,这样"调用方覆盖组件默认"按调用序生效(纯 CSS 拿不到元素上 class 的书写顺序,所以这必须在运行期做):

```tsx
import { cn } from "@teacss/preset-standard/merge";   // 预绑定标准词表,零配置
<div className={cn("p:4 flex", props.class)} />        // props 里的 p:8 覆盖 p:4
```

**为什么几乎不用维护冲突表**:靠[前缀↔属性双射](#前缀--属性双射),`property:value` 的冲突组**直接等于前缀**(`bg-color:red` 和 `bg-color:blue` 同组),零元数据。只有两类要补一张 **O(1) 小表**——裸关键字(`flex`/`hidden`→`display`,`text-truncate`→多个 atom)和 shorthand/longhand 重叠(`p` 与 `px`)。这张表由 **preset 声明**(词汇属 preset),一致性测试保证 rules 与表吻合;`tailwind-merge` 那种手维护的大冲突表在这里基本消失。

几条要点:

- **重叠默认非对称精确**:`p:4 px:8` → 两者都留(上下 4、左右 8),`px:8 p:4` → `p:4`(后写的 `p` 盖住 `px`)。
- **条件/`!important` 参与裁决**:不同 `@` 条件并存;`!important` 压过非 important。
- **保留输入序**,不做层叠重排(排序交给编辑器工具,不作为 CLI 行为);两者互不依赖。
- **机制在 core**(`createMerger`),**词汇在 preset**:自定义 preset 可传自己的 conflicts,标准 preset 内部小表驱动 `generator.merge` 和预绑定 `cn`。运行期 `cn` 只拉解析 + 合并(纯函数)+ 小表,**打包零引擎**。
- 插件可改写 token 流、冲突分组、或成对裁决(`tokens`/`group`/`resolve`)。

---

# 三、编辑器智能(language-service / language-server)

遵循 *core 拥有机制、preset 拥有词汇、工具包消费二者* 的边界:智能本身是机制,LSP 协议只是一种传输,因此拆成两层。

- **`@teacss/language-service`** —— 框架无关的编辑器智能库,在 `TextDocument` 上提供语义 token、补全、hover(展示 token 的输出 CSS)、文档颜色、matched positions,**不依赖 LSP `Connection`**。它承载 token 分解 + preset 分类器(`tokenSegments`)、语义 token legend、color/css helper,以及上下文/配置管理。非 LSP 宿主(Web playground、构建期检查器、Monaco/CodeMirror)都能直接复用。
- **`@teacss/language-server`** —— 基于上面这个 service 的**薄 LSP 适配**:`server.ts` 负责 stdio/IPC 入口、能力注册和 watcher,每个能力只是薄薄一层 LSP 形状转换(`SemanticTokensBuilder`、`CompletionItem`)。

实现要点:

- **智能建立在 TeaCSS core/preset 与 TeaCSS 配置之上**:配置经 `@teacss/config` 从 CSS 入口(`index.css` 的 `@preset` / `@custom` …)解析,编辑器设置 / 请求命名空间用 `teacss`(`teacss/*`)。
- **token 高亮**:用 LSP semantic tokens(`full`),把每个 token 按文法分解成带类型的片段:property、bare keyword(`class`)、`:`/`@`/`!`/`$` 等标点(`operator`)、value(数值 `number`、颜色 `enumMember`、任意值 `string`、具名值与伪类 `keyword`)、以及 `@cond` 里的选择器/组合子/伪元素体(`type`)。高亮复用 core 的 `parseClassToken`,offset 始终对齐;只给 generator 确认过的 token 着色。
- 补全能力消费 `@teacss/autocomplete`(suggestion 引擎)。

---

# 四、性能与体积

TeaCSS 引擎直接产出 CSS、不挂 PostCSS,生成性能与输出体积都以**测量优先**为准:`bench/` 目录对 TeaCSS vs Tailwind v4 做同一套公平基准(只比两边都支持的工具类、同一个 lightningcss 压缩、冷启动)。完整数据见 [`bench/RESULTS.md`](../../bench/RESULTS.md),复跑见 [`bench/README.md`](../../bench/README.md)。

**生成速度——真实量级追平/反超,压测规模也已逼近/反超。**

| 工具类数量 | TeaCSS vs Tailwind |
| --- | --- |
| ~1k(SIMPLE) | **0.90×**(略快) |
| 2k / 20k | **0.50× / 0.67×**(更快) |
| 50k | **0.90×**(略快) |
| 100k | **0.89×**(略快) |

- **≤20k 工具类——几乎所有真实项目的区间——TeaCSS 明显快于或持平 Tailwind**;在 5 万–10 万压测规模,本基线也保持约 0.9×。
- 原因是 v00.49 引入了 **condition descriptor cache**:大量唯一 token 仍会共享少量 `@hover` / `@md` / `@group-hover@dark` 条件组合,这些条件链只解析/编译一次,后续 base utility 复用 descriptor。它借鉴 cnfast 的"整串缓存之外,缓存 token 下层确定性描述符"思路,但仍保持 TeaCSS 的 parse → condition resolution → rule matching → generation 边界。

**输出体积——每个规模都明显更小。**

| 语料 | 压缩后 | gzip |
| --- | --- | --- |
| 常用工具类 | 0.95× | 0.75× |
| 复杂组合(深变体 / 任意值) | **0.41×** | 0.60× |
| 100k 工具类 | **0.44×** | 0.57× |

复杂场景 TeaCSS 输出**不到一半**:组合式 `--T-*` 变量没有每条工具类的 `@property` 样板,深变体栈也不重复展开。

> **怎么写规则更快**:规则派发分三层——**静态规则**(`O(1)` map 查找)> **字面前缀分桶的动态规则**(只扫本前缀那几条)> **fallback 动态规则**(每个带冒号 token 都要扫)。固定枚举请用 `makeStaticRules` 走静态;动态规则用字面 `^prop:` 锚定即可进桶。这是 preset 作者的性能须知。

---

# 五、路线图

TeaCSS 还在 1.0 之前、积极开发中——语法与 API 仍可能调整。下面是当前在做与待做的方向。

**语言 / 复用层**

- **CSS-in-JS 里的 `@apply`** —— `.css` 文件内的 `@apply` 已实现(见第二部分);tagged-template / 对象样式形态的 CSS-in-JS 还没接,需要一个把 CSS-in-JS 源喂给变换器的集成。

**性能(V1 优化路线)**

生成热路径已做过四轮 measurement-first 的优化(同步快路径、规则前缀分桶、第一轮 GC 微减、condition descriptor cache),都**输出字节级不变**;真实量级与压测规模都已追平/反超 Tailwind(见第四部分)。剩余候选优化不阻塞发布,只在 profile 再次指向对应瓶颈时推进:

- **更深的跨 token 复用编译产物** —— condition descriptor cache 已落地;后续可继续按变体 handler 签名缓存 `applyVariants` 的 continuation,或只对可证明纯净的 base utility 做 descriptor cache。
- **增量 emit** —— watch 模式下当前每次都重排/重拼整张样式表;缓存已组装的层结构、只打增量补丁,可让重建只跟变化的 token 成正比(真实开发体验的提升,比冷启动吞吐更值得)。

这些列入 V1,当前版本不阻塞发布。

---

> **状态**:Pre-1.0,MIT 许可。语言总览即本文;上手见 [usage](../knowledge/usage.md),完整词表见 [vocabulary](../knowledge/vocabulary.md),从 Tailwind 迁移见 [tailwind-to-teacss](../knowledge/tailwind-to-teacss.md)。
