# fzf 简介

`fzf` 是一个面向模糊匹配场景的轻量工具库。它的核心能力是根据用户输入的关键词，在一组候选项里快速找出最可能匹配的结果。

对 TeaCSS 这类后续可能需要做自动补全、规则建议、候选筛选的项目来说，`fzf` 适合承担“从大量候选里快速筛出少量高相关结果”这一步，而不是自己手写一套匹配和排序逻辑。

## 它解决什么问题

只要项目里开始出现候选列表，就很容易遇到这些问题：

- 用户输入通常是不完整的
- 候选项数量一多，简单的 `startsWith` 效果不够好
- 需要更自然的模糊匹配
- 需要给结果一个稳定、可解释的排序

`fzf` 的价值就是把这类“候选过滤和排序”能力收敛起来，让补全和建议系统有更好的基础体验。

## 为什么适合 TeaCSS

TeaCSS 后续可能会有这些需要候选筛选的场景：

- class token 自动补全
- 规则名或变体名提示
- 配置项名称搜索
- 命令行交互里的模糊选择

在这些场景里，用户往往不会输入完整单词，而是输入片段、缩写或几个关键字符。`fzf` 这类模糊匹配工具会比手写字符串包含判断更适合。

## 常见用法

### 从候选列表里做模糊查找

```ts
import { Fzf } from "fzf";

const candidates = ["text-red", "text-blue", "bg-red", "bg-blue"];
const fzf = new Fzf(candidates);

const result = fzf.find("tr");
```

这里的重点不是精确 API 细节，而是它的工作方式：

- 准备候选集
- 用用户输入做查询
- 返回按相关度排序的结果

### 作用在对象数组上

```ts
import { Fzf } from "fzf";

const candidates = [
  { label: "text-red", detail: "text color" },
  { label: "bg-red", detail: "background color" },
];

const fzf = new Fzf(candidates, {
  selector: (item) => item.label,
});

const result = fzf.find("bg");
```

这类方式更适合自动补全系统，因为真正需要展示的通常不是纯字符串，而是带说明、类型、插入文本的对象。

## 在 TeaCSS 里适合怎么用

在当前仓库结构下，`fzf` 更适合首先放在这些层：

- `packages-engine/autocomplete`：根据用户当前输入，对规则、变体、快捷方式做候选排序
- `packages-integrations/cli`：如果后面有交互式命令，可以做候选搜索
- `packages-engine/config`：如果未来有配置字段提示，也可以复用

比较稳妥的边界通常是：

- core 负责产出候选原始数据
- autocomplete / cli 负责模糊匹配和展示排序

这样能避免把“交互体验逻辑”塞进核心规则匹配流程里。

## 适合它的场景

- 自动补全候选排序
- 模糊搜索规则名、变体名、配置项
- 交互式 CLI 的候选过滤
- 候选量中等到较大时的输入联想

## 不适合它的场景

以下情况不一定需要 `fzf`：

- 候选项非常少
- 只需要精确匹配
- 只需要简单前缀匹配
- 没有交互式筛选需求

如果只是十几个固定选项、并且用户会完整输入，直接手写判断通常更简单。

## 在 TeaCSS 中的最小示例

```ts
import { Fzf } from "fzf";

const tokens = ["text-red", "text-blue", "bg-red", "bg-blue"];
const finder = new Fzf(tokens);

export function suggestTokens(input: string) {
  return finder.find(input).map((item) => item.item);
}
```

这个模式适合先在 `@teacss/autocomplete` 里落地，再慢慢扩展到更复杂的候选对象结构。

## 使用建议

- 先把候选生成和候选排序分开
- 不要让 core 直接依赖模糊匹配逻辑
- 输入联想结果要保持稳定，避免排序频繁抖动
- 候选对象结构尽量统一，方便后续复用同一套匹配器

## 总结

`fzf` 适合 TeaCSS 未来的自动补全和交互式候选筛选场景。它的价值不在于“多一个搜索库”，而在于把模糊匹配、结果排序和交互体验这部分能力标准化，减少后续自己维护筛选逻辑的成本。