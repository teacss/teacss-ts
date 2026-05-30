# TeaCSS v0 提案

## 状态

Draft。本文**只记录已确认的规则**;讨论中尚未定的想法不写入。

## 核心

一个 class token = **一条声明 + 若干尾随修饰**。

- 声明永远是 `property:value` —— **`:` 只做属性/值分隔这一件事**。
- 修饰沿固定顺序尾随,各用专属符号,职责互不重叠:
  **important(`!`)→ 目标(哪个元素)→ 伪元素(哪个盒子)→ 条件(什么情况)**。
- 另有两个跨声明能力:**分组 `{}`**(局部 DRY)与 **Shortcuts**(命名复用),都只是展开糖。

## Token 形态

```txt
property:value[!] [target] [::pseudo] [@cond(&cond)*]
```

- `target` = `>sel` | `_sel` | `+sel` | `~sel`(可接 `*` 通配)。
- 从左到右 **"主体 → 修饰"**;`[]` 为可选槽,均不嵌套;**token 内无空格**。

```txt
bg:red
bg:red!
w:calc(100%-1rem)
bg:red>li
p:2_*
c:var(--brand)@dark
bg:red!>li::after@hover&md
```

## 结构规则

1. **声明 `property:value`。** 按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内的 `:` 不算),左属性、右值。value 可直接写 CSS 函数值(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。

2. **`!important` —— 紧跟 value 的后缀 `!`。** 例:`bg:red!`、`bg:red!>li`。与条件 NOT 靠位置区分:**value 后 `!` = important,条件前 `!`(`@` / `&` 后)= NOT**。

3. **目标轴 —— 改"作用到哪个元素"。** 紧跟 `value[!]`:
   - `>` 子、`_` 后代、`+` 相邻兄弟、`~` 后续兄弟;`>*` 所有子、`_*` 所有后代;复杂目标进 `[]`。例:`bg:red>li`、`p:2_*`、`c:gray>[li.active]`。
   - 目标**位移主体**:其后的 `@cond` 作用在目标上;跨元素(父态 → 子)用 `@group-*` / `@peer-*`。

4. **伪元素 `::pseudo` —— 改"哪个生成盒子"。** 例:`bg:red::after`。`::` 是独立词元,不与单冒号冲突;每个 token 至多一个伪元素。

5. **条件 `@cond` —— 改"什么情况下生效"。**
   - 多条件用 `&` 连接,**恒为 AND**(全部成立才生效),顺序无关:`@hover&md&dark`。
   - 条件前缀 `!` = NOT(`@!disabled`、`@hover&!disabled`)。**不提供 OR**,"或"拆成多个 token。
   - **视口断点(mobile-first)**:`@sm`…`@2xl` = min-width ≥;`@max-sm`…`@max-2xl` = max-width <;区间 `@sm&max-lg`;任意值 `@min-[600px]` / `@max-[600px]`。不使用 `<` / `>`。
   - **容器查询**:加 `container-` 前缀,与视口同构 —— `@container-sm`、`@container-max-sm`、`@container-min-[475px]`,命名容器复用 `/label`(`@container-sm/sidebar`)。**裸 `@sm` = 视口,`@container-*` = 容器**。建立容器用普通声明(`container-type:inline-size`、`container-name:sidebar`);容器尺寸 token 由 preset 定义。
   - 层级由引擎规范化:媒体类 → `@media`,伪类 / 关系 → 选择器。

6. **原文区 `()` 与 `[]` —— 内部按字面,不参与符号解析。**
   - 操作符只在**原文区之外(depth 0)**生效。
   - `()` = CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 运算符空格由引擎补全。
   - `[]` = 任意值 / 任意选择器:**`_` 表空格**、`\_` 表字面下划线(`border:[1px_solid_red]`);如 `content:[""]`、`@has-[.active]`。

7. **分组 `{decl;decl;…}` —— 局部 DRY,纯展开。**
   - `{}` 内多条声明用 `;` 分隔,每条是 `property:value[!]`。
   - `}` 之后的目标 / `::pseudo` / `@cond` **分配给组内每条声明**。
   - 生成前展开成单声明原子类,`{}` 自身不产 CSS。例:`{bg:red;c:white;p:4}@hover` = `bg:red@hover c:white@hover p:4@hover`。

## 条件词汇

条件名**沿用 Tailwind 变体名**,前缀改 `@`、多条件用 `&` 叠、否定用前缀 `!`(对应 Tailwind 的 `not-*`)。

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
| 媒体·特性 | `@dark` `@light` `@motion-reduce` `@contrast-more` `@forced-colors` `@pointer-coarse` `@portrait` `@print` `@starting` `@supports-[…]` |
| 任意 | `@[&.is-dragging]`(任意选择器,`[]` 原文) |

**不走 `@` 平移的例外**:

- **伪元素** → `::`(规则 4),不写 `@before`。
- **`not-*`** → 条件前缀 `!`(`@!disabled`),不另造。
- **`*` / `**`(子 / 后代)** → 目标轴 `>*` / `_*`(规则 3),属定位而非条件。
- **容器查询** → `@container-*` 前缀(规则 5),区分于视口的裸 `@sm`。

## 值

1. **数值默认用原值;scale 由 rule 启用。** 默认 `value` 原样输出;若属性 rule 启用 scale,则 `4` = `1rem`(1 步 = `0.25rem`,`n` → `n × 0.25rem`),如 `p:4` → `padding:1rem`、`m:2` → `0.5rem`。

2. **颜色走调色板,色阶 `01`–`12`(12 档,两位零填充)。** 例:`bg:red-06`、`c:slate-12`。

3. **透明度用 `/`(0–100)。** `bg:red/50` = 50% 不透明度,`bg:red-06/50`。值侧 `/`(透明度)与条件侧关系 label 的 `/` 靠 `@` 边界区分。

4. **负值写在值里:`m:-4`**(= `margin:-1rem`)。负号属于值;**不支持** `-m:4`(属性侧不带符号),与 `property:value` 分离一致。

5. **主题变量用 `$`:`m:$gap`** → `margin:var(--gap)`。`$name` 引用主题变量(映射到 CSS 自定义属性)。
   - 组合模式条件即得"该模式下的变量值":`m:$gap@dark`(暗)、`m:$gap@light`(亮)。CSS 变量按模式级联,各模式作用域内 `$gap` 自动解析为该模式的值;不带模式则跟随当前模式。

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

## 符号职责

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `!` | value 后缀 = `!important`;条件前缀 = NOT |
| `> _ + ~` | 目标轴(子 / 后代 / 相邻兄弟 / 后续兄弟);`*` 通配 |
| `::` | 伪元素(目标盒子) |
| `@` | 条件标记 |
| `&` | 条件 AND(恒为与) |
| `$` | 主题变量引用(值侧) |
| `/` | 颜色透明度(值侧,0–100) |
| `{ ; }` | 多声明分组(`;` 分隔,尾随修饰分配到每条) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值 · 选择器) |
