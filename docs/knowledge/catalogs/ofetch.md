# ofetch 简介

`ofetch` 是一个轻量的请求工具，围绕原生 `fetch` 做了更适合工程化使用的封装。它的核心价值不是替代 HTTP 协议本身，而是把常见的请求、响应解析、错误处理和基础配置整合成更稳定的调用接口。

对 TeaCSS 这类构建工具或样式工具仓库来说，`ofetch` 适合放在“需要请求远端资源”的工具层，例如拉取远端配置、元数据、图标资源描述或 CDN 内容，而不是塞进核心解析逻辑。

## 它解决什么问题

直接使用原生 `fetch` 时，通常要自己重复处理这些细节：

- 手动判断响应状态是否成功
- 手动调用 `json()`、`text()` 等解析方法
- 组织查询参数和基础 URL
- 为请求统一 header、重试或超时策略
- 在 Node 和浏览器环境里保持调用方式一致

`ofetch` 的价值就是把这些高频样板收敛起来，让调用点更短、更稳定。

## 为什么适合 TeaCSS

TeaCSS 当前已经出现了远端资源获取场景，例如 `packages-presets/preset-icons/src/cdn.ts` 里通过动态导入 `ofetch` 获取 `$fetch`。这类需求和 `ofetch` 的定位很契合：

- 请求通常是工具链内部行为，不是复杂业务 API SDK
- 更关注“快速获取结构化结果”而不是完整网络层抽象
- 需要在构建或转换阶段以较低心智负担完成远端读取

如果后续 TeaCSS 的图标、配置或生态工具继续扩展到远端数据源，`ofetch` 会比手写重复的 `fetch` 包装更稳。

## 常见用法

### 直接请求 JSON

```ts
import { ofetch } from "ofetch";

const data = await ofetch("https://example.com/api/icons.json");
```

对于 JSON 响应，`ofetch` 会自动解析结果。

### 使用 `$fetch`

```ts
import { $fetch } from "ofetch";

const data = await $fetch("https://example.com/api/icons.json");
```

在实际项目里，`$fetch` 往往是更常见的调用形式。

### 带查询参数和请求方法

```ts
const result = await $fetch("https://example.com/api/search", {
  method: "GET",
  query: {
    q: "teacss",
    page: 1,
  },
});
```

### 创建带默认配置的请求实例

```ts
import { ofetch } from "ofetch";

const api = ofetch.create({
  baseURL: "https://example.com/api",
  retry: 1,
  timeout: 3000,
});

const icons = await api("/icons");
```

## TeaCSS 里适合怎么用

在这个仓库中，`ofetch` 更适合放在这些层次：

- 预设包：从远端图标服务或 CDN 拉取资源
- 配置辅助层：读取远端配置或元信息
- CLI 或工具层：做轻量网络请求

而 `packages-engine/core` 更适合保持纯输入到输出的本地转换能力，避免把网络 IO 推进核心路径。

## 最小示例

下面这个例子展示如何从远端拉取一个 JSON 资源，并在 TeaCSS 风格的工具函数里返回结果：

```ts
import { $fetch } from "ofetch";

export async function loadRemoteIcons(url: string) {
  return $fetch<Record<string, string>>(url, {
    retry: 1,
    timeout: 3000,
  });
}
```

如果这个函数用于图标预设层，就可以把远端请求和核心 CSS 生成逻辑解耦。

## 使用建议

- 把 `ofetch` 放在明确需要网络请求的边界层，不要扩散到核心转换逻辑
- 对远端资源请求设置合理的超时和重试，避免构建流程被长时间阻塞
- 对返回结构尽量补上泛型类型，减少结果退化成 `any`
- 对 CDN 或外部服务失败场景给出明确降级策略

## 不适合它的场景

以下情况不一定要用 `ofetch`：

- 完全没有远端请求需求
- 只做本地文件读写
- 已经有更重的专用 API 客户端并且需要其特性

这些场景里，额外引入请求封装不会带来实际收益。

## 总结

`ofetch` 适合 TeaCSS 在预设、CLI 和工具层处理轻量网络请求。它的价值在于把原生 `fetch` 的常见样板逻辑收敛起来，让远端资源获取更短、更清晰，也更容易维护。