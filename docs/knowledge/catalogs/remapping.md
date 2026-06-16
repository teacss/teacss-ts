# @jridgewell/remapping 简介

`@jridgewell/remapping` 是一个用来合并和重映射 sourcemap 的工具库。它的核心价值不是生成 sourcemap，而是在一段代码经历多轮转换之后，把中间过程产生的多份 map 合成为最终可用的一份结果。

对 TeaCSS 这类会对源码做多阶段文本变换的项目来说，`@jridgewell/remapping` 很适合承担 sourcemap 合并层，尤其是在多个 transformer 连续改写源码时。

## 它解决什么问题

只要源码不是一次变换完成，而是经历类似下面的链路：

- 先做预处理
- 再做指令转换
- 再做语法层改写
- 最后输出结果

那么每一轮转换都可能生成一份中间 sourcemap。问题在于，消费者真正需要的不是“每一步的 map”，而是“最终输出如何映射回原始输入”。

`@jridgewell/remapping` 的作用就是把这些中间 map 串起来，得到最终映射结果。

## 为什么适合 TeaCSS

TeaCSS 当前就已经存在很典型的适用场景：

- `MagicString` 改写后会生成 map
- 多个 transformer 可能连续修改同一份源码
- 最终产物希望仍然能回溯到原始输入

如果没有 map 合并层，多轮转换之后的定位信息就会越来越不可靠。`@jridgewell/remapping` 很适合把这部分职责从转换逻辑里单独抽出来。

## 常见用法

### 合并一组中间 sourcemap

```ts
import remapping from "@jridgewell/remapping";

const finalMap = remapping(maps, () => null);
```

这里的 `maps` 通常是一组按转换顺序收集到的 sourcemap。

### 在 loader 回调里补充 sources 内容

```ts
const finalMap = remapping(maps, (_, ctx) => {
  ctx.content = code;
  return null;
});
```

这种写法适合在合并 map 时，同时把最终或中间源码内容补进结果里，方便调试和工具消费。

## TeaCSS 里适合怎么用

在这个仓库里，`@jridgewell/remapping` 更适合放在共享的转换基础设施里，而不是分散到每个具体 transformer：

- `packages-engine/runtime`：统一处理多轮源码变换后的 map 合并
- 具体 transformer：只负责做自己的文本修改和生成单步 map
- CLI 或集成层：消费最终变换结果

这样的边界更清楚：

- transformer 负责改代码
- remapping 层负责把多轮 map 串起来

## 适合它的场景

- 多个 transformer 连续改写源码
- 需要输出稳定的最终 sourcemap
- 希望调试信息指向原始输入而不是中间产物
- 用 `MagicString` 或其他逐步改写工具生成了多份 map

## 不适合它的场景

以下情况不一定需要 `@jridgewell/remapping`：

- 整个流程只有一次变换
- 根本不产出 sourcemap
- 不关心调试或定位信息

如果 TeaCSS 某段处理只是简单生成最终字符串，而没有 map 需求，那就没必要引入这一层。

## 在 TeaCSS 中的最小示例

```ts
import type { EncodedSourceMap } from "@jridgewell/remapping";
import remapping from "@jridgewell/remapping";

export function mergeMaps(code: string, maps: EncodedSourceMap[]) {
  return remapping(maps, (_, ctx) => {
    ctx.content = code;
    return null;
  });
}
```

这个模式适合放在共享工具层，让多个 transformer 复用同一套 map 合并行为。

## 使用建议

- 只在确实存在多轮 map 链接时使用它
- 保持 map 收集顺序和实际变换顺序一致
- 把 map 合并逻辑集中到共享层，不要散落到各个 transformer
- 如果用了 `MagicString`，尽量每次有效变更后立即收集对应 map

## 总结

`@jridgewell/remapping` 适合 TeaCSS 这类存在多阶段源码改写的项目。它的核心价值是把中间 sourcemap 合并成最终可消费的结果，让调试、定位和后续工具集成保持可靠。