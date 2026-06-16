# Pathe 简介

`pathe` 是一个面向现代工具链的路径处理库。它的目标不是发明全新的路径模型，而是在 Node.js 常见路径操作基础上，提供更统一、更适合跨平台工具场景的 API 和结果表现。

对 TeaCSS 这类涉及配置文件、输出路径、虚拟模块和 CLI 输入输出的项目来说，`pathe` 适合承担路径拼接、规范化和相对路径处理这一层工作。

## 它解决什么问题

直接使用 Node.js 原生 `path` 能完成大多数任务，但在工具链项目里，经常会出现这些额外需求：

- 希望路径分隔符更统一
- 在不同平台上输出尽量一致的路径格式
- 处理相对路径、绝对路径和别名路径时减少细碎分支
- 在工具输出、日志和内部处理中使用一致路径语义

`pathe` 的价值就在于让这些路径操作更顺手，尤其适合构建工具和 CLI。

## 为什么适合 TeaCSS

TeaCSS 后续很可能会处理这些路径问题：

- 解析配置文件路径
- 计算入口和输出目录
- 生成虚拟模块或内部标识
- 在 CLI 中打印规范化后的路径

这些场景虽然不复杂，但很容易在不同模块里出现一堆零散路径处理。`pathe` 更适合做这层统一工具。

## 常见用法

### 拼接路径

```ts
import { join } from "pathe";

const outFile = join("dist", "index.css");
```

### 解析绝对路径

```ts
import { resolve } from "pathe";

const configFile = resolve(process.cwd(), "teacss.config.ts");
```

### 获取目录名和文件名

```ts
import { basename, dirname } from "pathe";

const dir = dirname("src/components/button.ts");
const file = basename("src/components/button.ts");
```

### 规范化路径

```ts
import { normalize } from "pathe";

const normalized = normalize("src\\styles\\index.css");
```

## TeaCSS 里适合怎么用

在这个仓库中，`pathe` 更适合放在工具和入口层：

- `packages-integrations/cli`：解析 entry、outDir 和配置路径
- `packages-engine/config`：处理配置文件定位
- 其他集成层：生成内部用的标准化路径

`packages-engine/core` 是否需要它，要看 core 是否真的需要接触文件系统路径；如果只是处理字符串和规则，尽量不要把路径工具带进去。

## 适合它的场景

- CLI 输入输出路径处理
- 配置文件路径计算
- 跨平台路径标准化
- 构建工具内部路径拼接

## 不适合它的场景

以下情况不一定需要 `pathe`：

- 路径操作极少
- 当前逻辑完全不接触文件系统
- 只是一次性脚本且平台差异不重要

如果 TeaCSS 某层只处理纯语法字符串，路径工具通常不是那个层的职责。

## 在 TeaCSS 中的最小示例

```ts
import { resolve, relative } from "pathe";

export function resolveEntry(root: string, entry: string) {
  const absoluteEntry = resolve(root, entry);
  return {
    absoluteEntry,
    displayPath: relative(root, absoluteEntry),
  };
}
```

## 使用建议

- 尽量在入口层统一做路径规范化
- 打印给用户看的路径和内部存储路径可以明确区分
- 不要把路径相关逻辑扩散到纯算法层
- 多平台工具输出时，优先保持路径表现一致

## 总结

`pathe` 适合 TeaCSS 这类既有 CLI 又会处理配置与输出路径的工具项目。它的价值在于让路径操作更统一、跨平台行为更稳定，并减少零散的路径处理代码。