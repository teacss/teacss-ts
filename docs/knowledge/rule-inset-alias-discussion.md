# Rule inset 缩写讨论

> 状态：部分实施。`junction` → `jun` 已确认并实现；cap 与 endpoint 的进一步缩写仍在讨论中。

## 讨论范围

本文记录 gap decoration 的 `rule-inset-*` TeaCSS token 缩写边界。`jun` 已进入代码、测试、Storybook、generated vocabulary 和外部技能文档；其余候选仍不授权实施。

## 当前实现

当前公开 token 直接保留 CSS property 的主要组成部分：

```txt
rule-inset-cap:
rule-column-inset-cap-start:
rule-row-inset-cap-end:

rule-inset-jun:
rule-column-inset-jun-start:
rule-row-inset-jun-end:

rule-inset-start:
rule-inset-end:
```

这套命名准确，但 axis、component 和 endpoint 组合后较长。

## 当前讨论约束

- `cap` 已经足够短，暂不继续缩写。
- `junction` 已统一缩写为 `jun`，不用 `join`。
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

### Junction（已实现）

`junction` 在所有公开 token 中统一缩写为 `jun`：

| 已移除 token | 当前 token | CSS property |
| --- | --- | --- |
| `rule-inset-junction:` | `rule-inset-jun:` | `rule-inset-junction` |
| `rule-column-inset-junction:` | `rule-column-inset-jun:` | `column-rule-inset-junction` |
| `rule-row-inset-junction:` | `rule-row-inset-jun:` | `row-rule-inset-junction` |

`jun` 只是 component 名称缩写，不承担方向含义。

endpoint 保留完整 `start` / `end`，只缩短 `junction`：

```txt
rule-column-inset-jun-start:
rule-column-inset-jun-end:
rule-row-inset-jun-start:
rule-row-inset-jun-end:
```

旧的 `junction` token 不保留兼容 alias。若后续选用独立 endpoint 短码，可以再讨论 `-st` / `-en`；不应在未确认含义边界前直接写成 `-s` / `-e`。

### Rule inset endpoints

`rule-inset-start:` / `rule-inset-end:` 以及对应的 column / row token 都使用 gap-relative endpoint 语义。本稿暂时全部保留完整 `start` / `end`，不为它们分配 `s/e/u/n`。

## 不采用 `x` / `y` 的原因

`x` / `y` 在 TeaCSS 中固定表示 physical axis。Gap decoration 的 `column` / `row` 由容器布局模型解释，不固定等于某个 physical axis；改成 `x` / `y` 会让 token 在 writing mode 或 flex direction 改变后失去稳定含义。因此本稿继续使用完整的 `column` / `row`。

## 尚未确认

1. Endpoint 保持 `start` / `end`，还是采用不属于全局方向码的 `st` / `en`。
2. 是否接受 `s` / `e` 在 rule-inset 家族中改为 segment-start / segment-end 的局部语义；当前不推荐。
3. `rule-inset-cap:` 是否进一步缩短为 `rule-cap:`。
4. `rule-inset-jun:` 是否进一步移除 `inset`，缩短为 `rule-jun:`。

当前实现直接替换旧 token，不保留兼容 alias。Storybook 继续按真实 CSS property 为 cap、junction 和各 endpoint 分页，页面内展示当前 canonical TeaCSS token。

剩余问题在明确确认并形成 spec 前，不继续调整实现。
