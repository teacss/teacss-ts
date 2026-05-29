# TeaCSS v0 提案

## 状态

Draft。从头重新梳理。本文**只记录已确认的规则**;未确认的想法只存在于对话,不写入本文。

## Token 形态

```txt
property:value[!] [>target|_target|+target|~target] [::pseudo] [@cond(&cond)*]
```

从左到右 **"主体 → 修饰"**:声明在前,important、目标、伪元素、条件依次尾随(`[]` 为可选槽,均不嵌套;token 内无空格)。

```txt
bg:red
bg:red!
w:calc(100%-1rem)
bg:red>li
p:2_*
c:var(--brand)@dark
bg:red!>li::after@hover&md
```

## 规则

1. **声明 `property:value`。** 按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内的 `:` 不算),左属性、右值。value 可**直接写 CSS 函数值**(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。

2. **`!important`(紧跟 value 的后缀 `!`)。** 例:`bg:red!`、`bg:red!>li`、`bg:red!@hover`。
   - 与条件 NOT 靠位置区分:**value 后缀 `!` = important,条件前缀 `!`(`@`/`&` 后)= NOT**。

3. **目标轴(组合符,改"作用到哪个元素")。** 紧跟 `value[!]` 之后:
   - `>sel` 子、`_sel` 后代、`+sel` 相邻兄弟、`~sel` 后续兄弟;`>*` 所有子、`_*` 所有后代。例:`bg:red>li`、`p:2_*`、`c:gray>[li.active]`。
   - 目标**位移主体**:其后的 `@cond` 作用在目标上;跨元素(父态 → 子)用 `@group-*` / `@peer-*`。

4. **伪元素 `::pseudo`(后缀,表目标盒子)。** 例:`bg:red::after`。`::` 是独立词元,不与单冒号冲突;每个 token 至多一个伪元素。

5. **条件 `@cond`(后缀)。**
   - 多条件用 `&` 连接,**恒为 AND**(全部成立才生效),顺序无关:`@hover&md&dark`。
   - 条件前缀 `!` = NOT:`@!disabled`、`@hover&!disabled`。
   - 不提供 OR;"或"的需求拆成多个 token。
   - **断点(mobile-first)**:`@sm`…`@2xl` = min-width ≥;`@max-sm`…`@max-2xl` = max-width <;区间用 `&` 叠(`@sm&max-lg`);任意值 `@min-[600px]`、`@max-[600px]`。不使用 `<` / `>`。
   - 层级由引擎规范化:媒体类 → `@media`,伪类 / 关系 → 选择器。

6. **原文区 `()` 与 `[]`(内部按字面,不参与符号解析)。**
   - 操作符只在**原文区之外(depth 0)**生效。
   - `()` = CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 运算符空格由引擎规范化。
   - `[]` = 任意值 / 任意选择器:**`_` 表空格**、`\_` 表字面下划线(`border:[1px_solid_red]`);如 `content:[""]`、`@has-[.active]`。

## 条件词汇

条件名**沿用 Tailwind 变体名**,前缀改 `@`、多条件用 `&` 叠、否定用前缀 `!`(即 Tailwind 的 `not-*`)。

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
| 媒体·特性 | `@dark` `@motion-reduce` `@contrast-more` `@forced-colors` `@pointer-coarse` `@portrait` `@print` `@starting` `@supports-[…]` |
| 任意 | `@[&.is-dragging]`(任意选择器,`[]` 原文) |

不走 `@` 平移的例外:

- **伪元素** → `::`(规则 4),不写 `@before`。
- **`not-*`** → 条件前缀 `!`(`@!disabled`),不另造。
- **`*` / `**`(子 / 后代)** → 目标轴 `>*` / `_*`(规则 3),属定位而非条件。
- **容器查询** → 待定(`@` 已被视口条件占用,需另立区分标记)。

## 值

1. **数值默认用原值;scale 由 rule 声明启用。** 默认 `value` 原样输出。若某属性 rule 启用 scale,则 `4` = `1rem`(1 步 = `0.25rem`,`n` → `n × 0.25rem`),如 `p:4` → `padding:1rem`、`m:2` → `0.5rem`。

2. **颜色走调色板,色阶 `01`–`12`(12 档,两位零填充)。** 例:`bg:red-06`、`c:slate-12`。

3. **透明度用 `/`(0–100):`bg:red/50` = 50% 不透明度。** 例:`bg:red-06/50`。值侧 `/`(透明度)与条件侧关系 label 的 `/` 靠 `@` 边界区分。

## 符号职责

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `!` | value 后缀 = `!important`;条件前缀 = NOT |
| `> _ + ~` | 目标轴(子 / 后代 / 相邻兄弟 / 后续兄弟);`*` 通配 |
| `::` | 伪元素(目标盒子) |
| `@` | 条件标记 |
| `&` | 条件 AND(恒为与) |
| `/` | 颜色透明度(值侧,0–100) |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值·选择器) |
