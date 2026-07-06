# 方向码词典

状态:implemented vocabulary guideline

日期:2026-07-07

范围:这份知识库集中记录 TeaCSS standard preset 中方向短码的词义边界。它描述 vocabulary 命名原则,不是 core parser 语法变化。已经进入 spec 或 review-locked 的家族仍以对应 spec 为准;新短码进入实现前需要逐家族批准。

## 核心规则

面向后续 vocabulary 设计,TeaCSS 应把 physical side、logical axis 和 logical edge 分成三类短码。不要让新的 canonical 设计继续让同一个短码跨类别复用。

| 类别 | 短码 | 含义 | CSS 概念 |
| --- | --- | --- | --- |
| physical side | `t` | top | physical top side |
| physical side | `r` | right | physical right side |
| physical side | `b` | bottom | physical bottom side |
| physical side | `l` | left | physical left side |
| logical axis / pair | `x` | inline axis | `*-inline` |
| logical axis / pair | `y` | block axis | `*-block` |
| logical edge | `s` | inline-start | `*-inline-start` |
| logical edge | `e` | inline-end | `*-inline-end` |
| logical edge | `u` | block-start | `*-block-start` |
| logical edge | `d` | block-end | `*-block-end` |

在新设计中,`x` / `y` 永远表示 logical inline / block,不表示物理 horizontal / vertical。需要物理方向时使用 `t` / `r` / `b` / `l` 或完整 CSS 物理属性名。

`u` / `d` 是 block-start / block-end 的记忆码,不是物理 up / down。它们会跟随 writing mode,所以在竖排文本中不一定对应视觉上的上/下。

## Token 形状

方向短码通常放在 family prefix 后面,形成 `family-direction:value`:

```txt
p-t:4
p-r:4
p-b:4
p-l:4

p-x:4
p-y:4

p-s:4
p-e:4
p-u:4
p-d:4
```

对应意图:

| Token 形状 | 意图 |
| --- | --- |
| `p-t:` | `padding-top` |
| `p-r:` | `padding-right` |
| `p-b:` | `padding-bottom` |
| `p-l:` | `padding-left` |
| `p-x:` | `padding-inline` |
| `p-y:` | `padding-block` |
| `p-s:` | `padding-inline-start` |
| `p-e:` | `padding-inline-end` |
| `p-u:` | `padding-block-start` |
| `p-d:` | `padding-block-end` |

Spacing、inset 和 radius 已按这个逻辑边短码合同实现。旧的 `xs` / `xe` / `ys` / `ye` edge 形态以及 radius 旧 corner 形态 `ss` / `se` / `es` / `ee` 不保留兼容 alias。

## Corner 组合

当属性族需要表达 logical corner 时,优先把 block 方向放在 inline 方向前面,因为 CSS logical corner longhand 也按 block-start/block-end 再 inline-start/inline-end 来命名。

| 组合 | 含义 | CSS 概念 |
| --- | --- | --- |
| `us` | block-start + inline-start | `start-start` corner |
| `ue` | block-start + inline-end | `start-end` corner |
| `ds` | block-end + inline-start | `end-start` corner |
| `de` | block-end + inline-end | `end-end` corner |

Radius 家族采用这套逻辑方向码后,对应 token 是:

```txt
radius-s:4x   /* inline-start corner pair */
radius-e:4x   /* inline-end corner pair */
radius-u:4x   /* block-start corner pair */
radius-d:4x   /* block-end corner pair */
radius-us:4x  /* block-start + inline-start corner */
```

具体 token 是否成为 canonical,仍要由对应家族 spec 决定。当前已批准的逻辑 corner 组合是 `radius-us:`、`radius-ue:`、`radius-ds:`、`radius-de:`。

## 与现有实现的关系

已实现并 review-locked 的合同不能被这份词典直接覆盖:

- Spacing / sizing 已通过人工检查并锁定。修改 `p-s:` / `p-e:` / `p-u:` / `p-d:`、`m-s:` / `m-e:` / `m-u:` / `m-d:` 或 `x-size:` / `y-size:` 前,必须先获得明确批准。
- Inset 当前使用 `inset-x:` / `inset-y:` 和 `inset-s:` / `inset-e:` / `inset-u:` / `inset-d:`。
- Radius 当前使用 `radius-t:` / `radius-r:` / `radius-b:` / `radius-l:`、`radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` 和 `radius-us:` / `radius-ue:` / `radius-ds:` / `radius-de:`。
- Border line 仍是工作方案,可在后续 spec 中决定是否采用 `s` / `e` / `u` / `d` 作为 logical edge slot。

这份词典的作用是给后续迁移和新家族提供一个集中参考:先区分 physical side、logical axis 和 logical edge,再由每个属性族决定是否采用以及是否迁移旧写法。Spacing、inset 和 radius 的旧 `xs` / `xe` / `ys` / `ye` 与旧 radius `ss` / `se` / `es` / `ee` 已由对应 spec 明确移除;其他历史实现不会因为这份词典自动失效。

## 设计守则

- `b` 只表示 physical bottom,不表示 block。block 语义使用 `y`、`u` 或 `d`。
- `x` / `y` 只表示 logical axis 或 pair,不表示 physical horizontal / vertical。
- `s` / `e` 只表示 inline-start / inline-end logical edge。
- `u` / `d` 只表示 block-start / block-end logical edge。
- 物理 pair 不使用 `x` / `y`;需要 left + right 或 top + bottom 时显式组合 physical side token,除非某个家族另有已批准 shorthand。
- 新短码不是自动全局开启。每个家族必须单独确认 canonical、移除项、兼容 alias、冲突合并和文档迁移。
