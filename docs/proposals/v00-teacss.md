# TeaCSS v0 — 核心语言与当前现状

Status: Implemented / current v0 record.

TeaCSS 是一套**冒号语法**的原子 CSS 工具集。每个 class 尽量读起来像一条 CSS 声明,状态、响应式、关系、目标选择器、任意 at-rule 都挂在同一根 `@` 条件轴上。

```txt
p:4
bg-color:red-500
bg-color:red-500@hover
p:4@md
{p:4;text-color:white;bg-color:red-500}@hover
```

本文只保留 v0 的**核心语法、设计理念、现状介绍与边界**。更具体的实现细节、包边界、词汇表、Storybook 编写规则和迁移材料放在知识库:

| 入口 | 内容 |
| --- | --- |
| [`docs/knowledge/current-implementation.md`](../knowledge/current-implementation.md) | 当前实现面、包入口、构建集成、Storybook、编辑器、性能与验证。 |
| [`docs/knowledge/usage.md`](../knowledge/usage.md) | 已实现语法的实用上手指南。 |
| [`docs/knowledge/language-architecture.md`](../knowledge/language-architecture.md) | core / preset / tooling 的架构边界。 |
| [`docs/knowledge/vocabulary.md`](../knowledge/vocabulary.md) | `presetStandard` 的完整工具词汇。 |
| [`docs/guides/storybook-gallery.md`](../guides/storybook-gallery.md) | Storybook 标准属性页的具体写法。 |

TeaCSS 仍处在 1.0 之前。本文描述的是**当前实现与设计意图**,不是永久冻结的稳定 API。

## 第一准则:LLM 友好

> **TeaCSS 的首要受众是大模型。一切语言和设计取舍,以"模型能否稳定预测输出"为第一基准。可预测性优先于简短。**

这条准则高于便利性、短写习惯和与其他工具的相似度。遇到取舍时,优先选择让人和模型都能从 token 文本直接推断输出的形式。

具体落点:

- **显式优于隐式**:宁可写 `text-color:`、`bg-color:`,也不要让 `text:` 或 `bg:` 根据值猜不同 CSS 属性。
- **前缀尽量只表达一个属性或一个稳定机制**:避免按值形态分派到多个属性。
- **一种概念尽量只有一种规范写法**:不同时保留多个同义缩写。
- **符号职责固定**:`:` 分隔 property/value,`!` 表示 important,`@` 表示条件轴,`$` 表示 CSS 变量,`[]`/`()` 是原文区。
- **行为先由测试锁住,再写进文档**:不要把未实现的别名、工具、配置字段或包出口写成现状。

## 心智模型

读懂 TeaCSS 只需要先记住一句话:

> **一个 class = 一条声明 + 可选的 `!important` + 一串 `@` 条件。**

完整 token 形态:

```txt
(property:value | keyword)[!](@cond)*
```

示例拆解:

```txt
bg-color:red-500@hover@md
```

| 片段 | 角色 | 含义 |
| --- | --- | --- |
| `bg-color` | 属性前缀 | 生成 `background-color`。 |
| `red-500` | 值 | 标准调色板 `red` 的 `500` 色阶。 |
| `@hover` | 条件 | 悬停状态。 |
| `@md` | 条件 | viewport `md` 以上。 |

读作:在 `md` 以上并且悬停时,把当前元素的背景色设为 `red-500`。

## 核心语法

### 声明

`property:value` 按第一个 depth-0 的 `:` 切分。`()` 和 `[]` 内部的 `:` 不参与切分。

```txt
p:4
m:-2
w:calc(100%-1rem)
bg-color:red-500/50
text-color:$ink|currentColor
```

不含 depth-0 `:` 的 token 是**裸关键字**,由 preset 的静态规则解释:

```txt
flex
hidden
border-box
truncate
```

裸关键字仍然可以挂 `!` 和 `@cond`。

### Important

值后的 `!` 表示 `!important`:

```txt
bg-color:red-500!
bg-color:red-500!@hover
```

它和条件否定靠位置区分:

```txt
bg-color:red-500!      /* important */
bg-color:red-500@!disabled  /* not disabled */
```

### 条件轴

`@` 统一表达相对当前元素的选择器、状态、关系、媒体查询、容器查询和显式 at-rule。多个 `@` 条件语义恒为 AND。

```txt
text-color:red-500@hover
text-color:red-500@>li
text-color:red-500@::after
text-color:red-500@group-hover
text-color:red-500@md
text-color:red-500@container-sm
text-color:red-500@supports(display:grid)
```

约定:

- 裸断点如 `@md` 指 viewport。
- 容器查询使用 `@container-*`。
- 否定使用 `@!disabled`、`@!supports(...)`。
- 任意选择器使用 `@[…]`;只有当 `&` 不在选择器开头时才显式写出。
- 目标/选择器条件先写,状态/关系其次,媒体/环境最后;引擎按语义输出选择器和 at-rule。

### 原文区

`()` 和 `[]` 内部按字面处理,不参与普通符号解析。

- `()` 用于 CSS 函数,如 `calc(...)`、`rgb(...)`、`var(...)`。
- `[]` 用于任意值或任意选择器;其中 `_` 表示空格,`\_` 表示字面下划线。

```txt
m:[1rem_2rem]
border:[1px_solid_red]
content:[""]@::before
grid-template-columns:[repeat(3,_1fr)]
```

### 分组

`{decl;decl;…}@cond` 是局部 DRY。分组本身不生成 CSS,只在生成前展开成多条普通 token。

```txt
{p:4;text-color:white;bg-color:red-500}@hover
```

等价于:

```txt
p:4@hover text-color:white@hover bg-color:red-500@hover
```

## 值与主题

值侧的解释属于 preset / rule 行为,但 v0 有几条跨词汇的稳定约定:

- 负值写在值侧:`m:-4`,没有 `-m:4`。
- 颜色调色板使用语义色阶 `100 150 200 300 400 500 600 700 800 850 900 950`。
- 颜色后的 `/NN` 表示透明度,如 `bg-color:red-500/50`。
- 值侧 `$name` 引用 CSS 变量:`m:$gap`;`$name|fallback` 表示 CSS var fallback。
- 属性侧 `$name:value` 定义 CSS 变量:`$gap:1rem`。
- 多值使用 `[]`,不支持裸空格多值。

主题在 CSS 入口通过原生 CSS custom properties 定义:

```css
@custom {
  --color-brand-500: #0f766e;
  --spacing: 0.25rem;
}

@custom dark {
  --color-brand-500: #5eead4;
}
```

## 配置边界

v0 的应用配置只在 CSS 入口中声明,没有 `teacss.config.*`。

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

当前边界:

- `@preset` 必须显式声明,没有隐含默认 preset。
- `@source` 声明扫描内容。
- `@custom` 声明主题变量和模式覆盖。
- `@teacss` 是生成工具类的占位符。
- app 层不添加自定义 rule;规则、变体、词汇和默认 theme 属于 preset。

## 设计边界

TeaCSS 的核心边界是:

> **core 拥有机制,preset 拥有词汇。**

| 层 | 拥有内容 |
| --- | --- |
| `@teacss/core` | token 解析、条件解析、层级、生成器、shortcut 和 class merge 机制。 |
| `@teacss/preset-standard` | 标准工具名、值域、调色板、主题默认值、条件别名和冲突元数据。 |
| integrations / tools | CLI、Vite、Rsbuild、Astro、PostCSS、Bun、语言服务、VS Code、Storybook 文档。 |

因此:

- 不把标准 preset 词汇硬编码进 core 解析层。
- 不让 app 层 JS 配置扩展标准语言。
- 词汇增删改必须同步规则、测试、词汇文档和 Storybook。

## 当前现状

v0 当前已经实现并文档化的主面包括:

- **原子语言**:`property:value`、裸关键字、`!`、统一 `@` 条件轴、`[]`/`()` 原文区、`{}` 分组。
- **CSS 入口配置**:`@preset`、`@source`、`@custom`、`@teacss`;入口发现支持 `package.json` 覆盖和 `index.css` / `src/index.css` 约定。
- **主题与模式**:theme 通过 CSS custom properties 暴露,`@custom dark/light` 写模式覆盖。
- **标准 preset**:按 canonical rule group 组织,完整词汇生成到 `docs/knowledge/vocabulary.md` 和 Storybook reference。
- **复用层**:`@apply` 可在 CSS 文件中就地内联;`cn` 提供运行期 class 拼接和语义合并;shortcuts 作为 preset / programmatic 复用机制存在。
- **编辑器智能**:`@teacss/language-service` 提供语义 token、hover、补全、文档颜色、matched positions;`@teacss/language-server` 是薄 LSP 适配。
- **Storybook 文档**:`standard/<group>` 属性页统一为标题区、默认展开 `Core examples`、默认收起 `Token reference`;reference 来自 generated vocab。
- **验证门**:`bun run test` 和 `bun run verify` 覆盖生成物、Storybook、包构建、示例构建和规则测试。

更具体的当前实现面见 [`docs/knowledge/current-implementation.md`](../knowledge/current-implementation.md)。

## 还未冻结

TeaCSS 仍是 pre-1.0。以下内容可以继续调整,但需要先通过提案、spec 或明确的用户确认来锁定:

- 还未发布为稳定契约的 utility 命名。
- 标准 preset 的新增覆盖范围。
- 构建集成选项和 CLI 体验。
- Storybook 教学内容的组织方式。
- 性能优化路线。

活跃的未来行为契约放在 [`docs/specs/`](../specs/)。当前没有活跃 spec 文档时,该目录只保留索引。

## 状态

TeaCSS v0 的方向是:用接近 CSS 声明的 token 形态,让人和模型都能稳定预测输出。核心语言以本文为准;具体用法、词汇和实现细节以知识库与测试为准。
