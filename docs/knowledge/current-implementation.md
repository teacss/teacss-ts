# 当前实现面

这篇知识库文档承接 [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md) 中不适合放在核心提案里的具体实现细节。提案只讲 v0 的设计理念、核心语法和当前状态;这里记录实现面、包入口、工具链和验证方式。

## 文档分工

| 文档 | 角色 |
| --- | --- |
| [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md) | v0 核心语法、设计理念、当前状态。 |
| [`language-architecture.md`](language-architecture.md) | core / preset / tooling 的架构边界。 |
| [`vocabulary.md`](vocabulary.md) | `presetStandard` 生成词汇的完整参考。 |
| [`../guides/storybook-gallery.md`](../guides/storybook-gallery.md) | Storybook 标准属性页的作者规则。 |

## 包与入口

| 包 | 当前职责 |
| --- | --- |
| `teacss` | all-in-one 入口;暴露 runtime `cn` 和集成子路径。 |
| `teacss/core` | 引擎 API;不暴露 generic merger。 |
| `@teacss/merge` | 唯一的 generic class merger 入口与扩展类型。 |
| `teacss/preset-standard` | 标准 preset 与配置 API。 |
| `teacss/preset-icons` | Iconify 纯 CSS 图标 preset；使用 canonical `icon:<collection>-<icon>` 规则。 |
| `teacss/vite` | Vite plugin pair。 |
| `teacss/rsbuild` | Rsbuild 插件。 |
| `teacss/astro` | Astro integration。 |
| `teacss/postcss` | PostCSS 插件。 |
| `teacss/bun` | Bun build plugin。 |
| `@teacss/cli` | standalone CSS 输出和 watch。 |
| `@teacss/language-service` | 编辑器智能库。 |
| `@teacss/language-server` | LSP 适配。 |
| `@teacss/vscode` | VS Code extension bundle。 |

## CSS 入口配置

应用配置当前只来自 CSS entry:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

实现规则:

- `@preset` 必须显式声明;缺失时不生成工具类并给出警告。
- 相对或绝对路径的本地 `@preset` 会解析同 package 内的静态模块依赖图;入口与 ESM、TypeScript、CommonJS、JSON 本地传递依赖共同进入 config `sources`，bare / 外部 package 依赖树不会扩散成无界 watcher。没有 `package.json` 时，边界保守地收窄到 preset 入口目录。Vite / Rsbuild 注册这些 sources 的 watch，PostCSS 报告 dependency。开发模式会关闭 Jiti 的持久 filesystem / module cache 并重新执行本地图；临时缺失的 preset 或静态传递依赖路径也会保留，以便文件创建后自动恢复；无扩展名的本地静态传递依赖会保留受支持的原路径、扩展名与目录入口候选，因此创建 `missing.ts` 等实际文件也能恢复。本地 preset 入口支持 top-level `await`，传递模块必须同步；依赖必须使用静态 `import` / `export` 或模块顶层的 literal CommonJS `require`。函数内 / 非 literal `require`、与 top-level `await` 混用的 `require`，以及不可追踪的 dynamic `import()` 都会明确报错，以保持完整且并发安全的 watch 图。
- 默认入口发现顺序是 `./index.css` → `./src/index.css`。
- `package.json` 的 `"teacss": { "entry": "..." }` 可以覆盖入口路径。
- `@source` 配置扫描内容,`!` 前缀表示排除。
- `@custom` 负责 theme 数据;未注册或非法变量照发 CSS var,但不注册成 theme token。
- `@teacss` 是生成样式的占位符。
- `@import` 保持原生 CSS 语义。

## 主题和值

标准 preset 通过 CSS custom properties 暴露 theme token:

- 阶梯色板来自 `theme.colors`,颜色 token 形如 `--color-red-500`。
- 语义颜色来自 `theme.semanticColors`,角色 token 形如 `--color-background`、`--color-foreground`、`--color-border`、`--color-emphasis`。
- 间距基数是 `--spacing`。
- JS theme 的 camelCase key 在 CSS var 中转为 kebab-case,如 `fontFamily` → `--font-family-*`。
- `@custom --color-name-step` 注册到 `colors`,`@custom --color-role` 注册到 `semanticColors`;形如 `--color-brand-250` 的非标准数字色阶会诊断但仍照发 CSS var。
- `@custom dark { ... }` 和 `@custom light { ... }` 生成模式覆盖,默认由 `.dark` / `.light` 触发。模式可以覆盖 `colors` 和 `semanticColors`。

值侧约定:

- scale 是否启用由具体 rule 决定。
- 颜色 palette 使用 `100…950` 色阶。
- 默认语义颜色包含 `background`、`foreground`、`border`、`emphasis`。
- 颜色后 `/NN` 表示 `0…100` 的整数透明度;非数字或越界修饰符不生成 CSS。
- `$name` 是 value-side CSS var 引用,`$name|fallback` 是 CSS var fallback。
- `$name:value` 是 property-side CSS var 定义。
- `[]` 是任意值和多值逃生口。

## 复用层

### 分组

`{decl;decl}@cond` 是局部展开语法,不生成独立 CSS。它适合在 class 字符串里少写重复条件。

### `@apply`

`@apply` 当前在任意 `.css` 文件内就地内联:

```css
.btn {
  @apply d:inline-flex p:4 radius:2x bg-color:red-500;
}
```

带条件 token 会生成宿主作用域的兄弟规则:

- `@apply p:4@hover` → `.btn:hover { ... }`
- `@apply m:2@md` → media query 包裹 `.btn { ... }`

同一变换器也处理 `@screen`、`theme()` 和 `icon()`。CSS-in-JS 还没有集成。

### 图标

`preset-icons` 只接受 `icon:<collection>-<icon-name>`，例如
`icon:carbon-sun`。值必须包含集合名；重叠集合取最长的已知集合前缀，确定后只加载一次，不按图标数据回退到较短集合。旧 `i-*`、第二个冒号和自定义 `prefix` 均无兼容入口。

CSS 中的 `icon()` 接收不带 property 前缀的同一 qualified value，例如
`icon("carbon-sun")`。class 规则与 `icon()` 共用 preset resolver，因此内联集合、Node 安装集合和 CDN 配置的解析行为一致。

### `cn`

`cn` 做 clsx-style 拼接和 TeaCSS 语义合并。标准 preset 预绑定冲突元数据,所以调用方可以覆盖组件默认 class:

```tsx
import { cn } from "teacss";

<div className={cn("p:4 d:flex", props.className)} />;
```

核心原则是同属性 / 同条件后写覆盖先写;不同条件并存;`!important` 参与裁决。

使用字面 CSS-wide keyword 的 `all:*` 只会清理 merger 已逐 token 证明可在同元素、同条件下完整覆盖的先前固定静态 standard utility。动态规则会继续保留，因为公开 theme/config 可能改变其输出；变量形式的 `all:$value`、未识别 token 和后写 utility 也继续保留。`direction`、`unicode-bidi`、CSS 自定义属性、依赖自定义属性的 composer state 和作用于后代元素的规则不属于 `all` 可完整替代的范围，因此 merger 不会误删它们。通过重叠 rules/shortcuts、preprocess/postprocess、variants、额外 presets 或 `configResolved` hooks 重定义 standard token 语义的配置不属于这份 standard-only proof，需要对应 preset 提供匹配的 merger metadata。

`@teacss/preset-standard/merge` 暴露标准词汇预绑定的 `cn`，并通过 `createStandardMerger({ plugins })` 组合其他 preset 的 merger metadata，而不公开内部 conflict table。`teacss` 的零配置 `cn` 在标准词汇之上组合官方 `@teacss/preset-icons/merge`，因此能隔离词法无效的 `icon:*`；该运行时检查不判断集合或图标是否已安装。完全自定义的 conflict metadata 或 merger plugin 使用独立的 `@teacss/merge`;Core generator 不提供 `merge` 方法,Core config 也不接受 `conflicts` 或 `mergePlugins`。

## 标准 preset 与 Storybook

`presetStandard` 的词汇按 canonical group 组织。生成链路要保持一致:

```txt
preset rules → generated vocab → docs/knowledge/vocabulary.md → Storybook Token reference
```

当前 Storybook 标准属性页统一结构:

1. 标题区,含必要的 W3C/CSSWG 链接。
2. 默认展开的 `Core examples`。
3. 默认收起的 `Token reference`。

reference 必须来自 generated vocab,保证每个生成 token 都出现在页面中。手写 demo 只负责核心示例和解释。

## 编辑器智能

`@teacss/language-service` 是框架无关的能力库,提供:

- semantic tokens
- hover 输出 CSS
- completion
- document colors
- matched positions
- CSS entry context / diagnostics

`@teacss/language-server` 只负责把这些能力适配成 LSP。VS Code extension bundle 使用这个 server。

## 性能与验证

性能基线以 `bench/` 为准,对比 TeaCSS 与 Tailwind v4 的冷启动生成、压缩体积和 gzip 体积。历史优化包括:

- sync fast path
- dynamic rule prefix buckets
- GC allocation reduction
- condition descriptor cache

当前提交前常用验证:

```bash
bun run typecheck
bun test
bun run test:rules
bun run verify
```

`bun run verify` 是 release-style 覆盖,包含 lint、typecheck、dependency-ordered build、packaging checks、example builds 和完整的根级测试。根级 Bun 测试发现已经包含 standard preset rules,因此不会再重复运行 `test:rules`。
