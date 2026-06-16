# Chokidar 简介

`chokidar` 是一个面向 Node.js 生态的文件监听库，用来稳定地观察文件和目录变化。它的核心价值不是“能监听文件”这件事本身，而是把不同平台下文件系统事件的差异和噪音处理掉，提供更一致的 watch 行为。

对 TeaCSS 这类可能有 watch 构建、配置热更新和开发时自动重建需求的项目来说，`chokidar` 适合承担文件变更监听层。

## 它解决什么问题

原生文件监听 API 往往会遇到这些问题：

- 各平台行为不一致
- 事件触发顺序不稳定
- 重命名、删除和批量写入处理麻烦
- 目录递归监听不够直接
- 忽略规则和过滤逻辑要自己补

`chokidar` 的价值就是把这些细节收敛起来，让 watch 模式更可预测。

## 为什么适合 TeaCSS

TeaCSS 很自然会有这些 watch 场景：

- 监听入口文件变化后重新生成
- 监听配置文件变化后重新加载配置
- 监听内容源变化后重新提取 class 或 token
- 开发模式下自动触发重建或 HMR 相关流程

这类场景对“监听结果稳定”很敏感，因此 `chokidar` 比自己拼监听逻辑更可靠。

## 常见用法

### 监听文件或目录

```ts
import chokidar from "chokidar";

const watcher = chokidar.watch(["src", "teacss.config.ts"], {
  ignoreInitial: true,
});
```

### 订阅变更事件

```ts
watcher.on("add", (path) => {
  console.log("file added", path);
});

watcher.on("change", (path) => {
  console.log("file changed", path);
});

watcher.on("unlink", (path) => {
  console.log("file removed", path);
});
```

### 关闭 watcher

```ts
await watcher.close();
```

## TeaCSS 里适合怎么用

在这个仓库中，`chokidar` 更适合放在 CLI 或工具集成层：

- `packages-integrations/cli`：实现 `watch` 命令
- 配置层：观察配置文件是否更新
- 开发辅助层：监听源码目录并触发重新生成

而 `packages-engine/core` 通常不应该直接依赖文件监听，因为核心逻辑更适合只处理“给定输入，产出结果”。

## 适合它的场景

- 构建工具 watch 模式
- 配置文件热更新
- 开发模式自动重建
- 需要忽略规则和递归监听的项目

## 不适合它的场景

以下情况不一定要用 `chokidar`：

- 只需要一次性读取文件
- 根本没有长期运行的 watch 进程
- 只是非常简单的实验性脚本

如果 TeaCSS 某段逻辑只做一次性构建，就不需要为了“可能的 watch”把监听能力推到核心层。

## 在 TeaCSS 中的最小示例

```ts
import chokidar from "chokidar";

export function watchSources(onInvalidate: (file: string) => void) {
  const watcher = chokidar.watch(["src", "teacss.config.ts"], {
    ignoreInitial: true,
  });

  watcher.on("change", onInvalidate);
  watcher.on("add", onInvalidate);
  watcher.on("unlink", onInvalidate);

  return watcher;
}
```

## 使用建议

- 把 watch 逻辑限制在 CLI 或集成层
- 监听配置文件和内容文件时，明确分开后续处理路径
- 对高频变更配合 debounce，避免重复构建
- 及时关闭 watcher，避免测试或脚本残留进程

## 总结

`chokidar` 适合 TeaCSS 未来的 watch 构建和配置热更新场景。它的价值在于让文件变化监听更稳定、跨平台行为更一致，并把这部分基础设施从业务逻辑里拆开。