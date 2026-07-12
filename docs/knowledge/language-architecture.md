# 语言架构

这篇笔记记录 TeaCSS 可复用的架构知识,供后续协作参考。

## 核心思想

TeaCSS 是一套围绕统一 `@` 条件轴的冒号语法原子 CSS 工具。最重要的设计边界是:

> **核心拥有机制,preset 拥有词汇。**

`@teacss/core` 负责理解 token 怎么解析、条件怎么变成选择器或 at-rule、规则怎么求值、CSS 怎么分层 —— 但它**不**硬编码标准工具词汇。

`@teacss/preset-standard` 负责工具名、值的 scale、调色板规则、条件别名、主题默认值,以及一切与词汇相关的行为。

`@teacss/merge` 负责独立的 runtime class joining 与 conflict resolution。它不属于 generator 管线;Core 不暴露 merger,也不接收 merger conflict/plugin 配置。

## Token 形态

```txt
(property:value | keyword)[!](@cond)*
```

- `property:value`:以**第一个 depth-0 的 `:`** 作为属性/值分隔符。
- `keyword`:由静态规则匹配的裸 token。
- `!`:紧跟在值之后,把生成的声明标记为 `!important`。
- `@cond` 段:挂接选择器、关系、媒体查询、容器查询或任意条件。
- `()` 与 `[]` 是原文区,边界内部不按普通 token 语法解析。

## 条件轴

`@` 轴把"相对被样式元素的所有条件"统一成一种东西。常见形态:

- `@hover`、`@focus`、`@disabled`:伪类或具名状态。
- `@::before`、`@::after`:伪元素。
- `@>li`、`@_svg`、`@+span`、`@~span`:目标选择器与组合符。
- `@group-hover`、`@peer-checked`:关系条件。
- `@md`、`@max-lg`:视口断点。
- `@container-sm`:容器查询。
- `@media(...)`、`@supports(...)`:显式 at-rule。
- `@[…]`:任意选择器。

多个 `@` 段之间是 **AND**。除非有提案明确改变这条规则,否则不要引入 OR 语法。

## 管线

一个 token 会流经这条概念管线:

```txt
源码 → 提取 → 解析 token → 解析条件 → 匹配规则 → 分配层级 → 生成 CSS
```

各环节的职责要分开:不要把 preset 词汇塞进解析层;除非功能确实需要,也不要把输出相关的假设下推到底层解析。

## 层级

TeaCSS 按有序的层(layer)输出 CSS:

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-50) primitives(-10) utilities(0)
```

数字越大,在正常源序里越靠后输出;`utilities` 层在最后,优先级最高。

## 包边界

| 包 | 边界 |
| --- | --- |
| `@teacss/core` | 机制:解析、条件求值、生成器、层级、配置、shortcuts。 |
| `@teacss/merge` | Runtime class joining、generic conflict resolution、扩展 hooks 与 merger types。 |
| `@teacss/preset-standard` | 词汇:工具、值、调色板、主题、条件别名、默认模式。 |
| `@teacss/cli` | 源码扫描、CSS 文件输出、watch 模式与命令行体验。 |
| `@teacss/postcss` | PostCSS 插件集成与 CSS 占位符注入。 |
| 工具类包 | 编辑器、自动补全、转换器与共享 helper 的行为。 |

## 文档规则

改动语法或行为时,顺手更新相邻测试和相关文档:

- `docs/proposals/v00-teacss.md` —— v0 核心语法、设计理念与当前状态。
- `docs/knowledge/vocabulary.md` —— 标准 preset 的工具词汇。
- `docs/proposals/` —— 语言方向、取舍与当前设计状态记录。
- `skills/llms.md` 与 `skills/teacss/SKILL.md` —— 面向 AI 的约束。
