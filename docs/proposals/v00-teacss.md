# TeaCSS v0 — 语言与设计总览

> 本文描述 TeaCSS v0 的当前语言与设计——单一的现状记录。文末「未实现」一节列出尚未落地的方向。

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

本文分四部分:

1. [原子语言核心](#一原子语言核心) —— token 形态、条件、值、配置(CSS 入口)、主题、规则、层级。
2. [Shortcuts](#二shortcuts复用层) —— 编译成同名 class 的复用层。
3. [编辑器智能](#三编辑器智能language-service--language-server) —— 语言服务与 LSP。
4. [测试与验证](#四测试与验证) —— 测试门禁。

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

- **值侧 = 引用**(写变量全名):`m:$gap` → `margin:var(--gap)`、`text-color:$color-card-red` → `color:var(--color-card-red)`。`$` **不做命名空间映射**;要用调色板色请走短写 `bg-color:red-500`(规则 2),两条路径互相独立。
- **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`,也可带条件,如 `$size:2.5rem@dark`。
- 配合模式条件即得"该模式下的变量值":`m:$gap@dark`、`m:$gap@light`。CSS 变量按模式级联。

**6. 多值只能走 `[]`,没有裸多值。** 多值 shorthand 用 `[]` 配合 `_`(原文区):`m:[1rem_2rem]`、`border:[1px_solid_red]`;**不支持裸多值**(如 `m:4 8`)。`[]` 内按原文处理,scale 不生效,需写明单位。

## 配置:CSS 入口

app 的全部配置在 CSS 入口文件(构建工具处理的那个 `index.css`),**没有 `teacss.config.ts`** —— CSS 入口是唯一配置源,所有集成(rsbuild / LSP / cli / postcss / vite / astro)都经 `@teacss/config` 从它解析:

```css
@preset "@teacss/preset-standard";          /* 选 preset(JS);必须显式声明,无隐含默认 */
@source "./src/**/*.{ts,tsx}";              /* 扫描内容(! 前缀排除) */
@custom { --color-brand-500: #7c3aed; }     /* 主题:原生 CSS 自定义属性,见下 */
@recipe btn { @apply inline-flex p:4; }     /* 具名复用 → .btn{} */
@teacss;                                     /* 占位符 → 生成的工具类 */
```

几条要点:

- **入口必须声明 `@preset`** —— 没有隐含默认 preset。缺 `@preset` 时不生成任何工具类,构建 / 加载期告警提示补上。`@teacss/config`(引擎层解析器)只认 preset 的**包名**、按项目 `node_modules` 解析,本身不依赖任何具体 preset(engine 不反向依赖 presets)。
- **入口发现 = 约定 + 可覆盖**:按序找 `./index.css` → `./src/index.css` → root 下第一个含 `@teacss` 的 `.css`;`package.json` 的 `"teacss": { "entry": "…" }` 可覆盖。都没命中 → 空配置。
- **指令职责**:`@preset` 选 preset(裸包名 / 相对路径,基准 = 入口目录)、`@source` 配扫描内容(`!` 前缀排除)、`@custom {}` 写主题(见下)、`@recipe` 定具名复用(→ shortcut)、`@teacss;` 是生成产物的占位符;原生 `@import` 保持 CSS 语义透传。
- **app 层不可加 rule** —— 规则 / 变体 / preset 选项是 preset 作者的事(JS);app 只写 CSS(数据层)。`defineConfig` / `createGenerator` 保留给 preset 包内部与编程式使用。

## 主题(Theme)

app 在 CSS 入口用 **`@custom {}`** 定义 / 覆盖主题——块内是**原生 CSS 自定义属性**,变量名即引擎内部 token 名,按前缀注册进对应命名空间(`--color-brand-500` → 调色板 `brand`,使 `bg-color:brand-500` 命中 `var(--color-brand-500)`):

```css
@custom {
  --color-brand-500: #7c3aed;             /* 新增 / 覆盖调色板档位(step ∈ 100…950) */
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

- **token 即 CSS 变量**:每个 token 是带命名空间的 CSS 变量(`--color-red-500`、`--spacing`、`--radius-1x`、`--font-family-sans` …),`bg-color:red-500` → `var(--color-red-500)`。`@custom` 写的名字**就是**这个变量名(方案 Y,不做映射);theme 键的 camelCase 在 JS 侧生成时转 kebab(`fontFamily` → `--font-family-*`)。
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

> **分组**:`rules/*.ts` 源码与 Storybook 画廊按 **28 个对齐 CSS 规范模块的分组**组织——一组一文件,`rules/index.ts` 按分组顺序聚合,画廊侧边栏同序;`gallery-parity` 测试逐 class 校验两侧一致。分组顺序:variable · spacing · sizing · positioning · flexbox · grid · alignments · layout · containment · fonts · typography · text · counters · backgrounds · borders · shadows · filters · compositing · masking · transforms · transitions · animations · scrolling · tables · interactivity · svg · rendering · a11y。画廊内各属性页另按 CSS 亲和度成组排序(非字母序),由各 `*.stories.tsx` 的 export 顺序控制。

## 简写属性策略:走 longhand,不做 CSS 简写

**决策**:CSS 的**简写属性**(`font`、`grid`、`background`、`mask`、`text-decoration`、`list-style` 简写等)**既不提供工具类,也不支持 `[…]` 任意值简写**(即不做 `font:[…]`、`grid:[…]` 这类"整段简写值"入口)。提供的是各自的 longhand(`grid-template-columns:`、`bg-color:`、`list-style-type:` 等)。

> **例外:** 只有 `border` / `outline` 保留为前缀,且**常用路径不发简写** —— 用 `--T` 默认变量 + longhand 组合,原始 `border:[…]` 简写仅作显式逃生口。其它简写(`background`、`list-style`)一律走 longhand(`bg-color:`/`bg-position:`、`list-style-type:`/`list-style-position:` …):这些 CSS 简写会**重置兄弟 longhand**、又无组合收益,留着违反可预测性。

> **`animation:` 同此模型(裸值取主题、`[…]` 走 raw)。** `animation:<name>` 从 `theme.animation` 解析 shorthand + 按需发 `@keyframes`,`animation:none` 复位,`animation:[…]` / `$var` 是 raw shorthand 逃生口(逐字,不展开主题/不发 keyframes)—— 和 `p:4`(scale)对 `p:[16px]`(任意)同构,纯按词法分派、不按值猜。早期的动词前缀 `animate:` 已并入 `animation:`(裸值/`[…]` 已把"具名 vs 逐字"分清,动词无需独立存在);无裸 raw shorthand,自定义动画走 `[…]` 或 `animation-*` longhand + `keyframes:<name>`。

**为什么**:longhand 拆开后天然**可组合** —— 响应式 / 状态 / 条件能分别作用在每个子属性上,语义更清晰;而一个整段简写值无法这样拆,再加上 `_`→空格 的拼接,可读性差、易出错。

**真要写整段时的出路**:用对应 longhand 的任意值(`grid-template-columns:[repeat(3,1fr)]`),或者干脆在自定义 CSS / `@apply` 里写。

**注意**:「带轴/带向」复合**不属于** CSS 简写(它们是 longhand 的可叠加分量):`translate`/`scale`(`--T-*-x/y/z`)、`rotate`+`skew`(共享 transform 链)、`filter`/`backdrop-filter`、`box-shadow`/`ring`、渐变引擎等都是 TeaCSS 自有的可叠加机制。渐变/遮罩引擎用独立分量变量(可叠加)实现,而非单一首段变量。**背景**(`bg-linear`/`bg-from`…→ `background-image`)、**遮罩**(`mask-linear`…→ `mask-image`)、**边框**(`border-linear`/`border-from`…→ `border-image-source`,各用独立的 `--T-bg-gradient-*` / `--T-mask-*` / `--T-border-gradient-*` 分量变量,互不干扰、可同元素共存)三套渐变引擎同构。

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
- **清晰短名可作规范名、删较长同义名**:`vis`(visibility)、`z`(z-index)、`mix-blend`(mix-blend-mode)、`snap-*`(scroll-snap-*)、`backface-vis`、`content-vis`、`animation-fill`/`-play`/`-timing`/`-iteration` …(`display` / `isolation` 等本身已够短、且无歧义短名的属性,直接用全名前缀 `display:` / `isolation:`,不在此列)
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
| `$` | 主题变量:值侧 = 引用 `var(--name)`;属性侧 = 定义 `--name` |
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

在**任意 `.css`** 规则里写 `@apply <tokens>;`,把这些 token 解析出的声明**就地内联**进该规则(区别于 `@recipe`/Shortcut 的「编译成具名 class」):

```css
.btn { @apply inline-flex p:4 rounded:2x bg-color:red-500; }
/* → .btn{ display:inline-flex; padding:calc(var(--spacing)*4); border-radius:…; background-color:var(--color-red-500); } */
```

- **带条件**:条件 token 改发宿主作用域的兄弟规则 —— `@apply p:4@hover` → `.btn:hover{…}`,`@apply m:2@md` → `@media{ .btn{…} }`;同一 `@apply` 里普通 token 内联、条件 token 拆出。同遍处理 `@screen` / `theme()` / `icon()`。
- **作用范围**:默认每个 `.css`(含 `.module.css`、`?inline`),无相关指令的文件快速跳过、零改动;rsbuild 可 `apply:false` / `apply:{test}` 调,vite/cli 默认开。
- **约定入口先生成**:内联只产声明,引用的主题 var 由入口 preflight 提供。
- 机制层在 `@teacss/directives`(css-tree,build-only,排除出 LSP bundle),各构建集成(rsbuild/vite/cli;astro 经 vite)默认接入;与 `@teacss/postcss` 输出一致(一致性测试兜底)。**CSS-in-JS 暂不支持**。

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

# 四、测试与验证

"每个包都被有意义地测过"是仓库的一条**强制属性**:

- 每个 `packages-engine/*`、`packages-presets/*`、`packages-integrations/*` 包都有至少一个**行为测试** —— 构造真实的公共入口、断言真实输出(生成的 CSS、转换后的源、CLI 退出码/输出、LSP token),不允许 `expect(true)` 这类占位。
- **门禁 `scripts/check-tests.mjs`** 在 `bun test` 之前扫描所有包,任何包没有 `*.test.ts` 就失败并指名 —— 缺口不会再悄悄出现,绿色即证明整个工作区可用。
- `cli` / `vscode` / `language-server` 的冒烟测试针对构建产物(`bun run build` 之后才跑;本地缺 `dist/` 时跳过,CI 里直接失败,逼着先 build);`preset-icons` 用内联自定义集合离线测试,不引入 `@iconify-json`。
- 测试一律用 `bun:test`(从 `"bun:test"` import,`expect().toEqual()`),不用 vitest。

---

# 五、性能:生成热路径与基线

**测量优先**。`bench/`(独立目录,非 workspace 成员)对 TeaCSS vs Tailwind v4 做生成性能 + 输出体积基准,三语料同一 fairness protocol:**SIMPLE**(常用工具类)、**EXTREME**(深变体栈 / 复杂任意值 / 冷门变体)、**HEAVY**((SIMPLE + 数千任意 `[…]` 值)× depth-≤6 变体栈,≈107k,N-sweep 到 100k)。基线见 [`bench/RESULTS.md`](../../bench/RESULTS.md);CPU profiler 见 `bench/profile.mjs`。

**结论(交叉点)**:真实量级(**≤20k 工具类**)TeaCSS 与 Tailwind **持平或更快**(0.72–0.92×),且输出 **~0.4–0.6× 体积**(组合式 `--T-*` 变量无每词条 `@property` 样板);**≥40k** 时 Tailwind 反超(50k–100k 约 1.2–1.3×)。TeaCSS 生成 ~线性、Tailwind 极端 N 下次线性,差距是每词条 GC 天花板,非算法悬崖。

**生成热路径**(每词条):`parseToken → matchVariants → parseUtil(规则派发)→ applyVariants → stringifyUtil`。

**规则派发分三层,性能差一个量级**(规则写法直接决定落到哪层):

1. **静态规则** `rulesStaticMap[token]` —— **O(1)** 对象查找,最先命中,连正则/handler 都不调。固定枚举→属性请用 `makeStaticRules`。
2. **分桶动态规则** —— 按**字面前缀**分桶。`buildDynamicIndex` 的 `dynamicRuleKeys` 枚举 `^前缀:` 的笛卡尔积(字面串 / `(a|b)` 组 / `[abc]` 类 / 可选 `?`,如 `^p((?:x|y)?):`→`{p,px,py}`),**仅当冒号强制**才分桶(可选冒号/裸 token 留 fallback,否则无冒号 token 路由不到)。每个桶是 `rulesDynamic` 的有序子序列,首个命中优先级 == 全量线性扫描。
3. **fallback 动态规则** —— 无可枚举前缀(`.`/`\d`/`$([\w-])`/可选冒号),被并入**每个桶** → **每个带冒号 token 都要扫**。已从 50 条压到 11 条(剩的都是真正 bare-matchable 或变量前缀)。

> **同步快路径**:全系统变体只有约 10 个且多数同步,rule handler 多数同步;`matchVariants` / `parseUtil` 仅当 `match()` / handler 返回 thenable 才 `await`(`isThenable`),单变体结果免 `Promise.all` —— 去掉「为同步工作付异步税」的每词条 Promise 分配。

**已落地的两轮优化**(均 measurement-first、输出**字节级不变**、全量测试为 oracle):

- **去异步税(#698)** —— 同步快路径。受控 profile:生成 CPU **−23%**、变体匹配自身 −67%、GC −25%。
- **前缀枚举分桶(#699)** —— fallback **50→11**、高频 token 候选正则 ~50→~12,生成 CPU 再 **−11%**;2304 token 优化前后同一 SHA。

**剩余瓶颈 = 每词条 GC(极端规模约 20%)**。堆采样定位到主分配在 util **输出构造**:`stringifyUtil`、`parseToken`、`applyVariants`(非早先猜的 `scopeContext`)。第一轮安全微减(v00.47:免重建 ruleMeta、≤1 变体省 slice/sort)把 stringifyUtil/applyVariants 堆分配降 43%/27%、生成 CPU ~−4%,字节级不变。诚实结论:GC 时间主要被**必需的输出**(10 万条规则的 selector/body 字符串 + 元组)占据,安全空间已近下限;更激进的 `applyVariants` continuation 重写收益个位数、风险更高,按第一准则默认不做。这是 50k–100k 反超 Tailwind 的主因。

---

# 未实现

以下方向尚未实现,保留为后续工作。

**代码健康**(均为 behavior-preserving,各自独立、可单独发布与回退):

- **A. 拆解 `@teacss/core` 的 god-object** —— **已评估、判定不做**(2026-06):审计后结论是这一项约七成是 churn。`types.ts` 是扁平的类型目录(非 god-object),拆分只会把紧耦合的类型散落 + 反而要再建 barrel,零收益。`generator.ts` 唯一的「god-method」是 `generate()` 的 layer/emit 段(`getLayer`/`getLayers`/`setLayer`,~115 行闭包),但这些闭包深度依赖 `generate()` 的局部状态(sheet/layers/cache/config…),抽成模块只是把耦合搬家、且在最被依赖的热路径上有回归风险,收益仅止于可读性。其中**唯一干净可抽**的纯函数 —— 父选择器排序比较器(`parentOrders` + 媒体宽度 + 字典序)—— 已抽成 `compareParents`。性能动因另由属性前缀分发索引解决(见 §五·性能)。其余维持现状。
- **B. 覆盖率信号(可选)** —— 测试门禁 `check-tests.mjs` 已检出"无测试文件 / 无断言 / 全 skip·todo / 误提交 `.only`";是否再加一个轻量覆盖率信号待定。
- **C. 打包正确性检查** —— **已落地**:`scripts/check-packaging.mjs` 校验每个包的发布 `.d.ts` 引用都在运行期依赖里声明、且 `types`/`exports` 目标文件存在,接进 CI(Build 之后)。落地时即抓出 `magic-string`(core)、`@iconify/types`(preset-icons)两处真实的「本地过、发布炸」类型面泄漏。
- **D.(较轻)收敛 `export *` 的公共面泄漏** —— 评估后**暂不做**(低价值):core 的 `export *`(含 `utils`)实际是一方包共用的内部 SDK,`package.json` 只暴露单一 `.` 入口、无子路径泄漏;为外部受众做 curated entrypoint + `./internal` 子路径属 churn,价值最低,机会性再说。

**语言 / 复用层待定**:

- **`@apply` 的 CSS-in-JS 形态** —— `.css` 文件内的 `@apply` 已实现(见第二部分),但 CSS-in-JS(tagged-template / 对象样式)里的 `@apply` 仍未做:目前没有集成把 CSS-in-JS 源喂给变换器。

**性能**(measurement-first,基线已建,见 §五):

- **每词条 GC** —— 第一轮安全微减已落地(v00.47:免重建 ruleMeta、省 slice/sort,堆 −43%/−27%、CPU ~−4%,字节级不变)。堆采样确认主分配是必需的输出构造(stringify/parseToken/applyVariants),安全空间已近下限;**更激进的 `applyVariants` continuation 重写**(命令式取代 reduceRight 闭包链 + `{...input}` 展开)是仅剩的较大杠杆,但收益个位数、回归风险高,**待显式决策**。
- 已落地的三轮(去异步税 #698、前缀枚举分桶 #699、GC 第一轮)已并入 §五;契约 v00.45–v00.47 归档。
