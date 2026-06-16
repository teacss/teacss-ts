# Iconify 简介

`Iconify` 不是单一的一个包，而是一组围绕图标集合、图标解析、图标加载和输出格式构建的工具。对 TeaCSS 当前代码来说，最直接相关的是 `@iconify/utils` 和它依赖的类型体系，例如 `@iconify/types`。

在这个仓库里，`Iconify` 主要服务于 `icon()` 这类样式函数场景：把图标名称解析成可用的 SVG 数据，再进一步转成 CSS 可消费的内容，例如 `url("data:image/svg+xml;utf8,...")`。

## 它解决什么问题

如果没有 `Iconify` 这一层，图标处理通常会落成几类麻烦事：

- 需要自己管理图标集合的读取和查找
- 不同图标源的数据格式不统一
- 图标名称、集合前缀和加载逻辑容易分散在各处
- 把 SVG 转成可嵌入 CSS 的字符串时容易遗漏编码和规范化细节
- 类型信息不足时，图标工具链会很快退化成 `any`

`Iconify` 把这套问题标准化了，尤其适合“按名字引用图标，再在构建时解析”的工作流。

## 为什么适合 TeaCSS

TeaCSS 的样式生成流程里，图标本质上是一种可转换资源：

- 输入侧是 `icon("collection:name")` 这类简洁表达
- 转换侧需要根据配置、前缀和集合来源去解析图标
- 输出侧通常要生成可直接进入 CSS 的结果

这和 `Iconify` 的能力边界是匹配的。仓库中 `packages-integrations/directives/src/icon.ts` 也已经按这个思路使用了 `@iconify/utils` 提供的加载器相关类型。

## `@iconify/utils` 和 `@iconify/types` 分别做什么

### `@iconify/utils`

这是更偏运行时和工具层的包，通常用于：

- 创建或约束图标加载器
- 处理图标集合加载
- 配合自定义图标集合与自动安装逻辑
- 辅助把解析后的图标数据接入构建流程

在 TeaCSS 里，它适合放在图标转换逻辑里，而不是核心 CSS 语义层。

### `@iconify/types`

这是类型定义层，主要提供图标数据结构和相关接口的类型基础。即使有些场景不会直接从它导入运行时代码，它依然有价值：

- 保持图标数据结构的类型一致性
- 减少工具链中图标相关对象退化成 `any`
- 为上层工具包和本地封装提供稳定的类型基础

## TeaCSS 里的典型使用方式

在 TeaCSS 当前方向里，Iconify 更适合出现在以下层次：

- `packages-integrations/directives`：处理 `icon()` 这类样式函数
- 图标预设层：提供集合、前缀、尺寸和自定义选项
- 构建期转换层：把图标解析成 CSS 可消费格式

而 `packages-engine/core` 更适合保持对图标具体实现的低耦合，避免把外部资源加载逻辑压进通用生成流程。

## 最小示例

下面是一个接近仓库当前用法的最小示例，展示如何声明加载器配置并生成 CSS 可用的 SVG 数据：

```ts
import type { IconifyLoaderOptions, UniversalIconLoader } from "@iconify/utils";

const loaderOptions: IconifyLoaderOptions = {
  addXmlNs: true,
  scale: 1,
  autoInstall: false,
};

const loader: UniversalIconLoader = async () => undefined;

async function toCssUrl(parseIconWithLoader: Function, encodeSvgForCss: Function, icon: string) {
  const parsed = await parseIconWithLoader(icon, loader, loaderOptions);
  if (!parsed) return;
  return `url("data:image/svg+xml;utf8,${encodeSvgForCss(parsed.svg)}")`;
}
```

实际项目里，`parseIconWithLoader` 和 `encodeSvgForCss` 往往来自预设或封装好的图标 API。

## 使用建议

- 把图标解析放在构建或转换阶段，不要放到运行时临时拼装
- 统一处理图标前缀、集合名和颜色替换逻辑，避免分散在多个模块
- 对外部图标集合加载保持显式配置，减少隐式安装或隐式查找带来的不确定性
- 给图标转换链路补齐类型，避免后续扩展时大量出现 `any`

## 不适合它的场景

以下情况不一定要引入 `Iconify` 相关包：

- 项目只使用少量固定内置 SVG
- 图标不会通过名称动态解析
- 不需要统一的图标集合管理能力

这些场景里，直接维护静态 SVG 资源通常更简单。

## 总结

对 TeaCSS 来说，`Iconify` 的意义在于把“图标名到 CSS 可用资源”的转换过程规范化。`@iconify/utils` 负责工具和加载侧能力，`@iconify/types` 补齐类型基础，两者一起能让图标相关转换逻辑更稳定、更易维护。