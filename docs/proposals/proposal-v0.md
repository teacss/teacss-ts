# TeaCSS v0 提案

## 状态

Draft.

本文定义 TeaCSS v0 的语言方向、核心语法、语义边界与首发范围。目标读者包括使用者、贡献者、设计系统维护者，以及需要评估 TeaCSS v0 是否适合采用的团队。

本文不是实现任务拆解，也不是变更日志。具体实现计划、迁移指南和包级发布说明应在独立文档中维护。

## 摘要

TeaCSS v0 是一套以 CSS 原生心智为基础的 property-first 样式语言。它以 `property:value` 作为基础声明模型，同时保留原子化 CSS 生成、快捷组合能力和面向组件结构的 recipes。

一句话概括：

```txt
TeaCSS v0 = CSS 原生声明 + 显式分组 + 结构化 recipes
```

## 背景与动机

Utility-first CSS 提供了高效的样式复用方式，但许多语法会逐渐远离 CSS 本身的词汇体系。结果是样式更难讨论、更难映射回平台行为，也更难在组件库或设计系统中形成稳定约定。

TeaCSS v0 选择相反的方向：

- 以 CSS 风格的 property/value 声明作为基础语法
- 用显式包装表达状态、条件和分组
- 用 recipes 表达稳定的组件结构样式
- 用 shortcuts 表达高频声明组合
- 避免在基础语法中承载过多隐式语义

v0 的目标不是一次性做成“全能语法”，而是先稳定一个可解释、可演进、低心智负担的核心模型。

## 目标

TeaCSS v0 需要满足以下目标：

- 提供稳定的 `property:value` 基础声明模型
- 保留原子化 CSS 生成能力
- 保持覆盖关系可预测
- 支持显式多声明 block
- 支持交互状态和外部条件
- 避免 `hover:p:2rem` 这类冒号前缀语法
- 让 recipes 成为组件结构样式的标准机制
- 让 shortcuts 专注于可复用声明组合
- 控制首发语法范围，为后续演进保留空间

## 非目标

TeaCSS v0 不试图成为：

- 完整 CSS 解析器
- 嵌套对象式 CSS 语言
- 组件 variant 系统的替代品
- Tailwind 语法兼容层
- 完整设计 token 规范
- 包含所有规划能力的一次性大版本

## 设计原则

### CSS 原生词汇

基础声明应尽量贴近 CSS：

```txt
p:2rem
bg:red
display:none
```

TeaCSS 可以提供 `p`、`bg` 等别名，但基础心智仍然是 property-first。

### 语法符号职责单一

在 v0 中，`:` 只用于 key/value 分隔。

允许：

```txt
p:2rem
bg:red
display:none
```

不作为 v0 主语法：

```txt
hover:p:2rem
sm:p:2rem
dark:bg:red
```

状态和外部条件通过显式包装表达，而不是通过冒号前缀表达。

### 显式分组

分组用于提升源码可读性，但不能引入隐藏语义。

一个 block 只是一组声明的边界。它不创建命名抽象，不引入继承关系，不改变 cascade layer，不改变 selector scope，也不改变覆盖规则。

### 保守核心

如果某个能力可以通过 recipes 或 shortcuts 表达，v0 应优先使用这些已有机制，而不是继续扩展基础语法。

## 核心语法

### 基础声明

基础声明 token 采用：

```txt
property:value
```

示例：

```txt
p:2rem
bg:red
display:none
```

当 `value` 省略时，表示动态值占位：

```txt
p:
```

概念上可理解为基于 CSS custom property 的输出：

```css
.p\:{padding:var(--ts-p);}
```

具体 custom property 命名属于实现细节。

### 值系统

TeaCSS v0 保留三类值：

1. 语义值

```txt
p:1x
bg:primary
```

2. 变量引用

```txt
p:$spacing-1x
```

3. Raw CSS value

```txt
p:[var(--spacing-1x)]
w:[calc(100%_-_2rem)]
```

值规则：

- `[]` 用于包裹 raw CSS value
- token 内空格用 `_` 表达
- 转义后的 `_` 表示字面量下划线
- raw value 在还原后应保持合法 CSS 值

## Block

### 普通 grouping block

普通 grouping block 用于在同一位置聚合多条声明：

```txt
(p:2rem bg:red)
```

等价于：

```txt
p:2rem
bg:red
```

grouping block 不改变 layer、specificity、状态、条件或覆盖行为。

### 状态声明 block

交互状态可以包裹一条或多条声明：

```txt
hover(bg:red)
hover(p:2rem bg:red)
focus(r:md)
active(opacity:80)
disabled(cursor:not-allowed)
```

多声明状态 block 会将相同状态应用到内部每一条声明：

```txt
hover(p:2rem bg:red)
```

等价于：

```txt
hover(p:2rem)
hover(bg:red)
```

状态包装是 token 语法的一部分，不使用冒号前缀形式。

### 外部条件 block

外部条件使用 `@` 与 `|`：

```txt
@md|p:2rem
@dark+md|hover(bg:primary-hover)
@md|(p:2rem bg:red)
@dark+md|hover(p:2rem bg:primary-hover)
```

规则：

- `@` 进入 external condition 层
- `+` 表示同层条件的 AND 组合
- `|` 表示进入下一规则层
- 目标可以是一条声明、一个 grouping block，或一个状态声明 block

## Recipes

Recipes 用于描述稳定的组件结构样式。

在 selector context 中，裸标识符表示 recipe 节点：

```txt
button
button-icon
button-label
```

典型 DOM 结构：

```html
<button data-recipe="button">
  <span data-recipe="button-icon"></span>
  <span data-recipe="button-label"></span>
</button>
```

示例配置：

```ts
const recipes = [
  ["button", "inline-flex items-center p:1x r:md"],
  ["button-icon", "inline-flex shrink:0"],
  ["button", "@dark+md|hover(p:2rem bg:primary-hover)"],
]
```

v0 recipe 规则：

- recipes 由 `data-recipe` 触发
- recipes 输出 attribute selector，而不是 class selector
- recipes 的声明侧复用普通 utility 的 token 解析与展开路径
- recipes 描述组件结构，不描述运行时 variant

以下 compound recipe selector 不纳入 v0：

```txt
button data-variant:solid
```

组件仍然可以在 DOM 上保留 state、variant、size 等属性，但 v0 不使用这些属性参与 recipe 匹配。

## Shortcuts

Shortcuts 用于定义可复用声明组合。

```ts
shortcuts: {
  "ui-button-base": "inline-flex items-center justify-center gap:0.5x",
}
```

shortcut 规则：

- shortcuts 用于复用高频声明集合
- shortcuts 不定义组件结构
- shortcuts 不替代 recipes
- shortcuts 不应携带隐藏 selector 语义

## 层级与覆盖

TeaCSS v0 沿用核心层级顺序：

| 来源 | 顺序 |
| --- | ---: |
| shortcuts | -10 |
| recipes | -5 |
| dynamic | -1 |
| default | 0 |

因此，实例 utility 可以覆盖 recipe 默认样式。

示例：

```txt
button recipe -> p:1x
instance utility -> p:2rem
```

实例 utility 应胜出，因为它位于更靠后的输出顺序。

## 实现说明

公开语言模型不依赖某个具体包，但 v0 实现可以通过 source transformer 在提取前做语法归一化。

`@teacss/transformer-variant-group` 的职责是在提取前展开 grouped syntax，把紧凑写法转为普通 token。它本身不生成 CSS，只改写源码文本，让后续 extractor、matcher 和 generator 使用统一路径处理。

示例：

```txt
cursor:(pointer wait)
```

展开为：

```txt
cursor:pointer cursor:wait
```

```txt
hover(cursor:pointer cursor:wait)
```

展开为：

```txt
hover(cursor:pointer) hover(cursor:wait)
```

因此，`@teacss/transformer-variant-group` 可以理解为 v0 block/grouping 语法的预处理层。

## v0 首发范围

TeaCSS v0 包含：

- `property:value` 基础声明
- 省略 value 的动态占位声明
- 语义值、变量引用和 raw CSS value
- 普通 grouping block
- 多声明状态 block
- 外部条件 block
- 由 `data-recipe` 触发的 recipes
- 用于复用声明组合的 shortcuts
- 默认层级与覆盖模型

## v0 不纳入范围

以下能力不在 v0 核心范围：

- compound recipe selector，例如 `button data-variant:solid`
- 命名、继承或参数化 block
- 嵌套对象式 CSS 语法
- 冒号前缀状态语法，例如 `hover:p:2rem`
- 冒号前缀断点语法，例如 `md:p:2rem`
- recipes 自动匹配 DOM state 或 variant 属性
- 完整 token 命名规范

## 稳定性承诺

TeaCSS v0 优先保证：

- 语法职责稳定
- 展开规则可预测
- 包边界清晰
- 心智负担低
- 后续演进路径明确

在 v0 宣布稳定前，除非某项语法会造成长期歧义，或移除后能显著简化核心模型，否则不应轻易做破坏性语法变更。

## 反馈方向

欢迎围绕以下问题反馈：

- `property:value` 是否足够直观
- 状态与条件包装是否比冒号前缀更容易理解
- grouping block 是否足够表达常见多声明场景
- grouping block 是否有滑向嵌套 CSS 语言的风险
- recipes 与 shortcuts 的职责边界是否清晰
- v0 不纳入范围是否足够保守

## 下一步

v0 定稿前，项目应补充：

- 完整语法参考
- 各语法能力的实现状态
- 现有用户迁移指南
- recipes 典型示例
- 状态与外部条件示例
- 已知限制与 v0 后规划
