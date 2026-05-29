# TeaCSS v0 提案

## 状态

Draft。从头重新梳理。本文**只记录已确认的规则**;未确认的想法只存在于对话,不写入本文。

## Token 形态

```txt
property:value [::pseudo] [!] [@cond(&cond)*]
```

**主体在前,修饰尾随**(`[]` 为可选槽位,均不嵌套;token 内无空格)。

```txt
bg:red
w:calc(100%-1rem)
bg:red!
bg:red::after
c:var(--brand)@dark
bg:red::after!@hover&md
```

## 规则

1. **声明 `property:value`。** 按**第一个 depth-0 的 `:`** 切分(`()` / `[]` 内的 `:` 不算),左边属性、右边值。value 可**直接写 CSS 函数值**(`calc` / `var` / `rgb` / `min` / `max` / `clamp` / `url` / `env` …),无需 `[]`。

2. **伪元素 `::pseudo`(后缀,表目标)。** 例:`bg:red::after`。`::` 是独立词元,不与单冒号冲突;每个 token 至多一个伪元素。

3. **条件 `@cond`(后缀)。**
   - 多条件用 `&` 连接,**恒为 AND**(全部成立才生效),顺序无关:`@hover&md&dark`。
   - 条件前缀 `!` = NOT:`@!disabled`、`@hover&!disabled`。
   - 不提供 OR;"或"的需求拆成多个 token。
   - 层级由引擎规范化:媒体类 → `@media`,伪类 / 关系 → 选择器。

4. **`!important`(值后缀 `!`)。** 位置在 value / `::pseudo` 之后、`@` 之前:`bg:red!`、`bg:red::after!@hover`。
   - 与条件 NOT 靠位置区分:**后缀 `!` = important,条件前缀 `!` = NOT**。

5. **原文区 `()` 与 `[]`(内部按字面,不参与符号解析)。**
   - 操作符 `::` `!` `&` `@` 只在**原文区之外(depth 0)**生效。
   - `()` = CSS 函数:`_` 保持字面(`var(--my_var)`),`calc` 的运算符空格由引擎规范化。
   - `[]` = 任意值 / 任意选择器:**`_` 表空格**、`\_` 表字面下划线(`border:[1px_solid_red]`);如 `content:[""]`、`@has-[.active]`。

## 符号职责

| 符号 | 职责 |
| --- | --- |
| `:` | property / value 分隔 |
| `::` | 伪元素(目标) |
| `@` | 条件标记 |
| `&` | 条件 AND(恒为与) |
| `!` | 后缀 = `!important`;条件前缀 = NOT |
| `()` `[]` | 原文区(`()` 函数 / `[]` 任意值·选择器) |
