# Rule inset 缩写讨论

> 状态：讨论中，未定稿，不授权实施。

## 讨论范围

本文只讨论 gap decoration 的 `rule-inset-*` TeaCSS token 如何缩短。当前代码、CSS property、测试、Storybook、generated vocabulary 和外部技能文档均保持不变。

## 当前实现

当前公开 token 直接保留 CSS property 的主要组成部分：

```txt
rule-inset-cap:
rule-column-inset-cap-start:
rule-row-inset-cap-end:

rule-inset-junction:
rule-column-inset-junction-start:
rule-row-inset-junction-end:

rule-inset-start:
rule-inset-end:
```

这套命名准确，但 axis、component 和 endpoint 组合后较长。

## 当前讨论约束

- `cap` 已经足够短，暂不继续缩写。
- `junction` 统一缩写为 `jun`，不用 `join`。
- `column` / `row` 保持完整单词，不用 `x` / `y` 替代。
- endpoint 不能直接套用全局方向码，因为这里的 CSS `start` / `end` 表示 gap segment endpoint，不是固定 logical edge。
- `s` / `e` 在全局方向码中只表示 inline-start / inline-end；`u` / `n` 只表示 block-start / block-end。
- 只优化 TeaCSS token 命名，内部生成的 CSS property 不改名。

## Endpoint 语义冲突

[CSS Gap Decorations](https://www.w3.org/TR/css-gaps-1/#segment-endpoints) 把 `start` / `end` 定义为某一条 gap centerline 上的 segment endpoint。规范同时说明，`column` / `row` 的含义由具体容器决定，并受 writing mode、flex direction 等布局条件影响。

因此下面的固定映射并不在所有容器中成立：

```txt
column start/end = u/n
row start/end = s/e
```

它在常见水平 grid 图示中容易理解，但不能作为跨 grid、flex、multicol 和不同 writing mode 的公共 token 契约。`start` / `end` 是 gap-relative endpoint，而 `s/e/u/n` 是 element-relative logical edge；两者不是同一坐标系。

## 候选映射

### Cap

无 endpoint 的 cap token 暂时保持原名：

```txt
rule-inset-cap:
rule-column-inset-cap:
rule-row-inset-cap:
```

最短候选是把 endpoint 写成 `s` / `e`：

| 当前 token | 候选 token | CSS property |
| --- | --- | --- |
| `rule-column-inset-cap-start:` | `rule-column-inset-cap-s:` | `column-rule-inset-cap-start` |
| `rule-column-inset-cap-end:` | `rule-column-inset-cap-e:` | `column-rule-inset-cap-end` |
| `rule-row-inset-cap-start:` | `rule-row-inset-cap-s:` | `row-rule-inset-cap-start` |
| `rule-row-inset-cap-end:` | `rule-row-inset-cap-e:` | `row-rule-inset-cap-end` |

但这种写法会让 `s/e` 在本家族中变成 segment-start / segment-end，与全局 inline-start / inline-end 含义冲突。本稿不把它视为已确认方案。更保守的候选是继续使用 `start` / `end`，或引入只属于 endpoint 的 `st` / `en`；两者仍待选择。

### Junction

`junction` 在所有候选 token 中统一缩写为 `jun`：

| 当前 token | 候选 token | CSS property |
| --- | --- | --- |
| `rule-inset-junction:` | `rule-inset-jun:` | `rule-inset-junction` |
| `rule-column-inset-junction:` | `rule-column-inset-jun:` | `column-rule-inset-junction` |
| `rule-row-inset-junction:` | `rule-row-inset-jun:` | `row-rule-inset-junction` |

`jun` 只是 component 名称缩写，不承担方向含义。

endpoint 部分尚未定稿。保守写法只缩短 `junction`：

```txt
rule-column-inset-jun-start:
rule-column-inset-jun-end:
rule-row-inset-jun-start:
rule-row-inset-jun-end:
```

若后续选用独立 endpoint 短码，可以再讨论 `-st` / `-en`；不应在未确认含义边界前直接写成 `-s` / `-e`。

### Rule inset endpoints

`rule-inset-start:` / `rule-inset-end:` 以及对应的 column / row token 都使用 gap-relative endpoint 语义。本稿暂时全部保留完整 `start` / `end`，不为它们分配 `s/e/u/n`。

## 不采用 `x` / `y` 的原因

`x` / `y` 在 TeaCSS 中固定表示 physical axis。Gap decoration 的 `column` / `row` 由容器布局模型解释，不固定等于某个 physical axis；改成 `x` / `y` 会让 token 在 writing mode 或 flex direction 改变后失去稳定含义。因此本稿继续使用完整的 `column` / `row`。

## 尚未确认

1. Endpoint 保持 `start` / `end`，还是采用不属于全局方向码的 `st` / `en`。
2. 是否接受 `s` / `e` 在 rule-inset 家族中改为 segment-start / segment-end 的局部语义；当前不推荐。
3. `rule-inset-cap:` 是否进一步缩短为 `rule-cap:`。
4. `rule-inset-jun:` 是否进一步移除 `inset`，缩短为 `rule-jun:`。
5. 新语法是否直接替换现有语法，是否保留兼容 alias。
6. Storybook 是否继续为 cap、jun 和各 endpoint 分页，还是按 component 合并说明。

在以上问题确认并形成 spec 前，不调整实现。
