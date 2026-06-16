# CAC 简介

`cac` 是一个轻量的命令行参数解析库，适合为 Node.js 或 Bun 工具快速搭建清晰、可维护的 CLI 入口。它的定位不是“全家桶式命令行框架”，而是提供一套足够直接的命令、选项和帮助信息抽象。

对 TeaCSS 这类会有 CLI 包、构建命令和配置入口的项目来说，`cac` 适合承担命令定义层，让参数解析逻辑和真正的业务逻辑保持分离。

## 它解决什么问题

直接手写 `process.argv` 虽然能工作，但很快就会遇到这些问题：

- 子命令解析容易分散
- 帮助信息需要手写维护
- 参数校验边界不清楚
- 默认值、别名和布尔开关容易混乱
- CLI 行为不容易测试

`cac` 的价值就是把这些基础能力收敛成一个更稳定的命令层。

## 为什么适合 TeaCSS

TeaCSS 的 CLI 很自然会出现这些需求：

- `build`、`watch`、`version`、`help` 之类的子命令
- 输入文件、输出目录、watch、minify 等选项
- 清晰的帮助文本
- 尽量少的命令解析样板代码

`cac` 在这类场景下比较合适，因为它足够轻，不会把 CLI 结构变得过重，但又比手写参数解析稳定很多。

## 常见用法

### 创建 CLI

```ts
import { cac } from "cac";

const cli = cac("teacss");
```

### 定义命令和选项

```ts
cli
  .command("build [entry]", "Build a TeaCSS project")
  .option("--watch", "Watch files for changes")
  .option("--outDir <dir>", "Output directory")
  .action((entry, options) => {
    console.log(entry, options.watch, options.outDir);
  });
```

### 处理版本和帮助

```ts
cli.version("0.1.0");
cli.help();
cli.parse();
```

这类 API 很适合 TeaCSS CLI，因为命令结构能直接从代码里读出来。

## TeaCSS 里适合怎么用

在当前仓库里，`cac` 最适合放在 [packages-integrations/cli/package.json](packages-integrations/cli/package.json) 对应的 CLI 层：

- 定义可用命令
- 解析参数
- 输出帮助信息
- 把解析结果转交给核心能力

比较稳妥的职责边界通常是：

- `cac` 负责命令和参数入口
- `packages-engine/config` 负责读取配置
- `packages-engine/core` 负责真正的生成逻辑

这样能避免把参数解析细节扩散到核心逻辑里。

## 适合它的场景

- 小到中型 CLI 工具
- 有多个子命令的构建工具
- 想保持命令定义清晰直接
- 希望帮助信息自动生成

## 不适合它的场景

以下情况不一定需要 `cac`：

- 只有一个极小命令，没有复杂参数
- CLI 只是临时脚本
- 已经采用了更完整的命令行框架并深度绑定

如果 TeaCSS CLI 只是一次性脚本，直接读 `process.argv` 也能做；但只要 CLI 是正式对外能力，`cac` 更稳妥。

## 在 TeaCSS 中的最小示例

```ts
import { cac } from "cac";

const cli = cac("teacss");

cli
  .command("build [entry]", "Build project")
  .option("--watch", "Watch mode")
  .action((entry, options) => {
    console.log("build", entry, options.watch);
  });

cli.help();
cli.parse();
```

## 使用建议

- 让命令解析停留在 CLI 包，不要渗进 core
- 帮助文本保持直接，不要堆过多术语
- 参数解析后尽快转成内部明确的数据结构
- 复杂命令的执行逻辑放到独立函数里，方便测试

## 总结

`cac` 适合 TeaCSS 这类需要正式 CLI 入口的工具项目。它的价值在于让命令定义、帮助输出和参数解析保持清晰统一，同时不把 CLI 层做得过重。