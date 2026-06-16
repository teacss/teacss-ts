# Colorette 简介

`colorette` 是一个非常轻量的终端着色工具，用来给命令行输出添加颜色和样式。它不负责日志级别、reporter、prompt 或日志管理，本质上只解决一件事：让输出文本更容易区分和阅读。

对 TeaCSS 这类会有 CLI 输出和调试信息的项目来说，`colorette` 适合用在“已经决定要输出什么内容之后”，再给文本本身加上视觉层级。

## 它解决什么问题

原生终端输出默认只有纯文本。对于下面这些信息，如果没有颜色区分，可读性会很快下降：

- 成功提示
- 警告信息
- 错误信息
- 标题和关键路径
- 调试模式下的辅助信息

`colorette` 的价值就是在不引入复杂日志系统的前提下，快速给终端文本增加层次感。

## 为什么适合 TeaCSS

TeaCSS 后续很可能会有这些轻量终端输出场景：

- CLI 命令执行完成提示
- 输出配置文件路径
- 打印生成结果摘要
- 显示警告或错误的重点字段

这些场景不一定都需要完整日志系统，但经常需要一层清晰的颜色表达，这正是 `colorette` 适合的地方。

## 常见用法

### 基本着色

```ts
import { blue, green, red, yellow } from "colorette";

console.log(green("Build complete"));
console.log(yellow("Config file is deprecated"));
console.log(red("Build failed"));
console.log(blue("Using TeaCSS config"));
```

这就是它最常见的使用方式：对已有字符串做颜色包装。

### 拼接更明确的终端提示

```ts
import { bold, cyan, dim, green } from "colorette";

console.log(`${bold(green("Done"))} ${dim("in")} ${cyan("128ms")}`);
```

当 CLI 需要更清晰的结果摘要时，这种做法很常见。

## 它和 consola 的区别

如果和 `consola` 对比，可以这样理解：

- `colorette`：颜色工具
- `consola`：日志系统

`colorette` 只负责把文本染色，不提供这些能力：

- `info` / `warn` / `error` 级别体系
- 日志标签
- 自定义 reporter
- prompt
- console / stdout 包装
- 测试 mock

所以在 TeaCSS 里，两者通常不是互斥关系，而是职责不同。

## 在 TeaCSS 里适合怎么用

在这个仓库里，`colorette` 更适合放在输出层：

- `packages-integrations/cli`：对最终打印给终端的文字做着色
- `packages-engine/config`：高亮配置文件路径、状态词和错误重点
- `packages-engine/core`：通常不建议直接依赖它

这背后的原则很简单：

- core 负责结果和错误
- CLI 负责把结果展示得更清楚

## 适合它的场景

- 轻量 CLI 输出美化
- 手动拼接终端消息
- 对成功、失败、警告文本做快速高亮
- 不想引入完整日志系统时

## 不适合它的场景

以下情况通常更适合 `consola`：

- 需要统一日志级别
- 需要带标签的日志输出
- 需要 reporter
- 需要测试里 mock 日志
- 需要 prompt 或日志包装能力

换句话说，`colorette` 更适合“渲染文本”，不适合“管理日志”。

## 在 TeaCSS 中的最小示例

```ts
import { cyan, green, red, yellow } from "colorette";

export function printConfigLoaded(file: string) {
  console.log(`${green("Loaded config:")} ${cyan(file)}`);
}

export function printConfigFallback() {
  console.log(yellow("No config file found, using default config"));
}

export function printBuildError(message: string) {
  console.error(red(message));
}
```

这个模式适合那些输出已经确定、只差终端视觉层级的场景。

## 使用建议

- 只在最终输出层使用它
- 不要把颜色逻辑混进核心算法
- 先保证消息内容清晰，再考虑颜色
- 如果日志开始变复杂，优先考虑升级到 `consola`

## 总结

`colorette` 适合 TeaCSS 这类需要轻量终端着色的项目场景。它的优势在于简单、直接、负担低，适合给 CLI 和配置提示增加视觉层级；但如果需求上升到完整日志系统，应该交给 `consola` 处理。