# Consola 简介

`consola` 是一个面向 Node.js、CLI 工具和浏览器环境的日志工具。它的目标不是简单替代 `console.log`，而是提供一套更一致、更易扩展、表现更好的日志输出能力。

对 TeaCSS 这类既有核心库、又有 CLI 和后续工具集成需求的项目来说，`consola` 适合承担统一日志入口，让调试信息、构建提示、警告和错误输出保持同一套风格。

## 它解决什么问题

直接使用原生 `console` 虽然足够简单，但很快会遇到这些问题：

- 日志级别不统一
- 成功、警告、错误没有一致语义
- CLI 输出样式比较粗糙
- 测试时不容易 mock
- 不方便扩展自定义 reporter

`consola` 的价值就是把这些“日志基础设施”收敛起来，让库和工具层使用同一套日志模型。

## 为什么适合 TeaCSS

TeaCSS 未来很可能同时存在这些输出场景：

- CLI 启动和构建提示
- 配置加载状态提示
- 规则匹配或转换阶段的警告
- 调试模式下的详细日志
- 测试环境下的日志 mock

`consola` 对这些场景都比较合适，因为它既能提供比 `console` 更好的默认输出，也保留了足够清晰的扩展能力。

## 常见用法

### 直接使用全局实例

```ts
import { consola } from "consola";

consola.info("Using TeaCSS");
consola.start("Building project...");
consola.success("Build complete");
consola.warn("A config option is deprecated");
consola.error(new Error("Build failed"));
```

这是最直接的用法，适合大多数 CLI 或工具输出。

### 创建独立实例

```ts
import { createConsola } from "consola";

const logger = createConsola({
  level: 3,
});

logger.info("TeaCSS config loaded");
```

当你不想依赖默认全局实例，或者想为某个子系统单独控制日志级别和 reporter 时，这种方式更合适。

### 使用带标签的 logger

```ts
import { consola } from "consola";

const configLogger = consola.withTag("config");
configLogger.info("Resolved config file");
```

这在 TeaCSS 里很有用，因为可以把不同模块的日志分组，比如 `config`、`cli`、`generator`。

## TeaCSS 里适合怎么用

在当前仓库结构下，`consola` 更适合首先放在工具层和 CLI 层：

- `packages-integrations/cli`：输出命令执行状态、构建进度、配置加载信息
- `packages-engine/config`：输出配置发现、加载、回退和错误信息
- `packages-engine/core`：只在确实需要暴露警告或调试信息时使用

比较稳妥的边界通常是：

- 核心算法尽量返回结果或抛出错误
- CLI / config 层决定如何把这些信息打印给用户

这样能避免让日志输出逻辑污染核心运行流程。

## 适合它的场景

- CLI 工具输出
- 构建过程状态提示
- 配置加载与解析提示
- 有明确日志级别区分的项目
- 需要测试时 mock 日志行为

## 不适合它的场景

以下情况不一定需要 `consola`：

- 只有极少量一次性调试输出
- 完全不关心日志级别和表现形式
- 只是本地临时 `console.log`

如果只是临时调试，原生 `console` 依然更轻。只有当日志开始成为项目能力的一部分时，`consola` 才更有价值。

## 你大概率会用到的能力

- 日志级别：`info`、`warn`、`error`、`success`、`debug` 等
- 自定义实例：`createConsola()`
- 标签隔离：`withTag()`
- 自定义 reporter：适合机器可读输出或测试接管
- 包装 console/stdout：适合集成场景
- mock：适合测试环境验证日志调用

## 在 TeaCSS 中的最小示例

```ts
import { consola } from "consola";

const logger = consola.withTag("teacss");

export function logConfigLoaded(file: string) {
  logger.success(`Loaded config from ${file}`);
}

export function logConfigFallback() {
  logger.warn("No config file found, using default config");
}
```

这个模式适合先从 CLI 或 config 包开始落地，再决定是否要把更多日志能力向 core 扩展。

## 使用建议

- 先把 `consola` 用在 CLI 和配置入口层
- 核心逻辑尽量不要直接依赖日志输出副作用
- 提前定义好哪些信息属于 `info`、`warn`、`error`
- 模块较多时，用 `withTag()` 给日志分组

## 总结

`consola` 适合 TeaCSS 这类既有库又有 CLI 的项目。它的价值不只是“日志更好看”，而是让日志级别、输出风格、扩展方式和测试策略保持一致，减少后期工具层的混乱。