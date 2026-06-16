# lru-cache 简介

`lru-cache` 是一个面向内存缓存场景的工具库。它的核心能力是把最近使用过的数据保留在内存里，并在容量超出限制时优先淘汰最久未使用的数据。

对 TeaCSS 这类既有核心计算、又可能有自动补全、配置解析和重复查询场景的项目来说，`lru-cache` 适合承担“重复计算结果缓存”这部分职责，避免同一批输入被反复解析和匹配。

## 它解决什么问题

当一个项目开始频繁处理重复输入时，通常会遇到这些问题：

- 相同输入会被重复解析
- 自动补全或规则匹配会重复计算
- 缓存如果自己手写，容易没有容量边界
- 长时间运行后，内存占用可能不可控

`lru-cache` 的价值就是提供一套成熟的、带容量限制的缓存机制，让性能优化保持可控，而不是无限堆积内存。

## 为什么适合 TeaCSS

TeaCSS 后续可能出现这些适合缓存的点：

- 相同 token 的解析结果
- 自动补全查询结果
- 配置文件解析后的中间结果
- 规则或变体匹配的临时结果

这些数据往往有两个共同点：

- 会被重复访问
- 不值得永久保存

这正好符合 LRU 缓存的使用场景。

## 常见用法

### 创建一个有限容量缓存

```ts
import { LRUCache } from "lru-cache";

const cache = new LRUCache<string, string>({
  max: 500,
});
```

这表示缓存最多保留 500 条记录，超出后会自动淘汰最久未使用的项。

### 读取和写入缓存

```ts
const key = "text-red";
const cached = cache.get(key);

if (!cached) {
  const value = "computed-result";
  cache.set(key, value);
}
```

这就是最常见的使用方式：

- 先查缓存
- 没命中再计算
- 把结果写回缓存

### 使用过期时间

```ts
import { LRUCache } from "lru-cache";

const cache = new LRUCache<string, unknown>({
  max: 200,
  ttl: 1000 * 60,
});
```

如果某些结果只适合短时间复用，`ttl` 会比无限缓存更稳妥。

## 在 TeaCSS 里适合怎么用

在当前仓库结构下，`lru-cache` 更适合首先放在这些层：

- `packages-engine/core`：缓存热点 token 的解析或匹配结果
- `packages-engine/autocomplete`：缓存相同输入下的候选结果
- `packages-engine/config`：缓存短时间内重复读取的配置解析结果

比较稳妥的边界通常是：

- 只缓存纯函数式、可重复使用的结果
- 不缓存强依赖外部状态且容易过期的数据

这样能避免缓存把逻辑变得不透明。

## 适合它的场景

- 重复 token 解析
- 重复自动补全查询
- 重复规则匹配
- 需要控制缓存容量的长时间运行进程

## 不适合它的场景

以下情况不一定需要 `lru-cache`：

- 计算本身非常便宜
- 输入几乎不会重复
- 结果强依赖实时外部状态
- 数据量很小，缓存带来的复杂度大于收益

如果没有明显重复查询热点，先不要急着引入缓存层。

## 在 TeaCSS 中的最小示例

```ts
import { LRUCache } from "lru-cache";

const tokenCache = new LRUCache<string, string[]>({
  max: 300,
});

export function getCachedSuggestions(input: string, resolveSuggestions: (query: string) => string[]) {
  const cached = tokenCache.get(input);

  if (cached)
    return cached;

  const suggestions = resolveSuggestions(input);
  tokenCache.set(input, suggestions);
  return suggestions;
}
```

这个模式适合先在 `@teacss/autocomplete` 里落地，因为补全查询往往最容易出现重复输入。

## 使用建议

- 先确认热点查询再加缓存，不要一开始就到处塞缓存
- 缓存 key 要简单、稳定、可预测
- 给缓存设置明确的容量上限，避免无限增长
- 只有在结果可重复复用时才缓存

## 总结

`lru-cache` 适合 TeaCSS 未来的热点查询缓存和重复计算优化场景。它的核心价值不在于“让代码更复杂”，而在于用可控的方式换取更稳定的性能表现，同时避免内存无限增长。