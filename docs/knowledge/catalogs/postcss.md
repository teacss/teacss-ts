# PostCSS 简介

`postcss` 是一个 CSS 转换工具链。它把 CSS 解析成可遍历、可修改的语法树，交给插件处理，再把结果输出回 CSS。

对 TeaCSS 来说，PostCSS 更适合作为集成层入口：它负责接收用户项目里的 CSS 文件，运行 TeaCSS 的生成逻辑，并把生成结果写回 PostCSS 的处理流程中。

## 它解决什么问题

当用户项目本身已经使用 PostCSS 时，TeaCSS 如果能作为 PostCSS 插件接入，就可以少引入一条额外的构建路径：

- 复用项目已有的 PostCSS 配置
- 在 CSS 处理流水线中生成 TeaCSS 工具样式
- 和其他 PostCSS 插件按顺序协作
- 让 Vite、Webpack、Rollup 等构建工具通过已有 PostCSS 能力接入

PostCSS 的价值不在于替代 TeaCSS 的核心生成逻辑，而是提供一个成熟、通用的 CSS 插件入口。

## 为什么适合 TeaCSS

TeaCSS 的核心职责是从配置、内容和规则生成 CSS。PostCSS 插件层可以把这些能力接到用户熟悉的 CSS 工具链里：

- `packages-engine/core` 负责规则匹配和 CSS 生成
- `packages-engine/config` 负责加载 `teacss.config`
- `packages-engine/runtime` 负责配置上下文和 transformer 复用
- `packages-integrations/postcss` 负责把这些能力包装成 PostCSS 插件

这样的边界能让 PostCSS 只处理“怎么接入 CSS 流程”，而不把输出细节或文件系统扫描逻辑重新实现一遍。

## 在 TeaCSS 中的使用方式

`@teacss/postcss` 可以作为普通 PostCSS 插件使用：

```js
import teacss from "@teacss/postcss";

export default {
  plugins: [teacss()],
};
```

如果需要在 CSS 中指定 TeaCSS 生成内容的位置，可以使用占位注释：

```css
/* @teacss-placeholder */
```

如果没有占位注释，插件会把生成的 CSS 追加到当前 CSS 后面。

## 适合它的场景

- 用户项目已经有 PostCSS 流程
- 构建工具通过 PostCSS 处理 CSS
- 希望 TeaCSS 生成结果和其他 PostCSS 插件一起运行
- 需要在 CSS 文件中控制生成内容的插入位置

## 不适合它的场景

以下情况不一定需要 PostCSS 集成：

- 只想用 CLI 扫描文件并输出独立 CSS 文件
- 只在核心包内测试规则生成
- 当前任务只涉及 TeaCSS 语法、规则或 preset 设计
- 项目没有 CSS 构建流水线

这些场景下直接使用 `teacss` 或 `@teacss/core` 会更简单。

## 使用建议

- 把 PostCSS 逻辑保持在 `packages-integrations/postcss`，不要推入核心生成层
- 复用 `packages-engine/runtime` 中已有的 context 和 transformer 能力
- 让插件选项尽量贴近 TeaCSS 配置对象，减少额外概念
- 对插入位置使用明确占位符，避免依赖隐式字符串拼接规则

## 总结

PostCSS 适合 TeaCSS 的构建工具集成层。它提供稳定的 CSS 插件接口，让 TeaCSS 可以进入用户现有的 CSS 流程，同时保持核心语言规则和生成逻辑的边界清晰。
