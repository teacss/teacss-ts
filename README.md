# TeaCSS

TeaCSS 是一套**冒号语法**的原子化 CSS 工具集:每个 class 读起来就是一条 CSS 声明,所有状态、响应式、关系、任意选择器都挂在同一根 `@` 条件轴上。以 Bun workspace 组织。

```txt
p:4                     间距 scale 的 padding
bg-color:red-500        调色板取色的背景色
m:-2                    值侧负向间距
bg-color:red-500@hover  相对当前元素的条件
p:4@md                  响应式条件
{p:4;text-color:red-500}@hover   局部分组
```

一句话记住整套语法:**一个 class = 一条声明 + 可选的 `!important` + 一串 `@` 条件。**

## 为什么是 TeaCSS

它的第一受众是**大模型**:一切语言取舍以「对 LLM 友好」为准——**可预测性优先于简短**。前缀与属性一一对应(不按值重载、不设并存缩写),输出能仅凭 token 文本推断,模型零推理即可预测。边界很清楚:**core 负责机制,preset 负责词汇。**

真实量级(≤2 万工具类)生成性能与 Tailwind 持平或更快,输出体积在复杂场景**不到一半**(见 [bench/RESULTS.md](./bench/RESULTS.md))。

## 包

最省事的方式是装一个 **[`teacss`](./packages-integrations/teacss)** 元包——它把引擎、标准 preset 和各构建集成都聚到一处,用子路径取用:

```ts
// vite.config.ts
import { pluginTeacss } from "teacss/vite";          // ← 一个依赖搞定
export default { plugins: [pluginTeacss()] };
```

`teacss` · `teacss/vite` · `teacss/postcss` · `teacss/astro` · `teacss/rsbuild` · `teacss/bun` · `teacss/preset-standard` · `teacss/preset-icons`。

也可以按需单独装。各包按职责分组,API 见各自 README:

- **`packages-engine/*`**(机制)—— `core`、`runtime`、`config`、`autocomplete`。
- **`packages-presets/*`**(词汇)—— `preset-standard`、`preset-icons`、`rule-helpers`。
- **`packages-integrations/*`**(工具链)—— `teacss`(元包)、`cli`、`postcss`、`vite`、`rsbuild`、`astro`、`bun`、`directives`、`language-service`、`language-server`、`vscode`、`inspector`。

## 命令

| 命令 | 说明 |
| --- | --- |
| `bun test` | 跑工作区测试(门禁 + 用例)。 |
| `bun run test:rules` | 跑 `preset-standard` 的规则测试。 |
| `bun run build` | 构建所有包。 |
| `bun run typecheck` | 从根做类型检查。 |
| `bun run docs:start` / `docs:build` | Storybook 画廊——`:3000` 开发 / 静态构建。 |
| `bun run release` | Nx release(固定版本;先跑 test + build)。 |

## 文档

- **上手** —— [usage](./docs/knowledge/usage.md)、[词表 vocabulary](./docs/knowledge/vocabulary.md)、[knowledge 索引](./docs/knowledge/index.md)。
- **设计总览** —— [docs/proposals/v00-teacss.md](./docs/proposals/v00-teacss.md)(语言与设计的对外文章)。
- **从 Tailwind 迁移** —— [tailwind-to-teacss](./docs/knowledge/tailwind-to-teacss.md)。
- **贡献 / AI 协作** —— [AGENTS.md](./AGENTS.md)。
- **示例项目** —— [React + Vite](./examples/react-vite)、[React + Tailwind](./examples/react-tailwind)、[React + Rsbuild](./examples/react-rsbuild)、[Astro](./examples/astro-basic)、[Astro + Tailwind](./examples/astro-tailwind)。

## 状态

Pre-1.0、积极开发中——语法与 API 仍可能调整。MIT © Billgo([LICENSE](./LICENSE))。
