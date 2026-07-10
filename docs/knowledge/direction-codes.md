# 方向码词典

状态:implemented vocabulary guideline

日期:2026-07-10

范围:这份知识库集中记录 TeaCSS standard preset 中方向短码的词义边界。它描述 vocabulary 命名原则,不是 core parser 语法变化。已经进入 spec 或 review-locked 的家族仍以对应 spec 为准;新短码进入实现前需要逐家族批准。

## 核心规则

面向后续 vocabulary 设计,TeaCSS 应把 physical axis / side、logical axis 和 logical edge 分开。不要让同一个短码跨类别复用。

| 类别 | 短码 | 含义 | CSS 概念 |
| --- | --- | --- | --- |
| physical side | `t` | top | physical top side |
| physical side | `r` | right | physical right side |
| physical side | `b` | bottom | physical bottom side |
| physical side | `l` | left | physical left side |
| physical axis / pair | `x` | physical x axis | left + right / horizontal |
| physical axis / pair | `y` | physical y axis | top + bottom / vertical |
| logical axis / pair | `a` | inline axis; along inline axis | `*-inline` |
| logical axis / pair | `c` | block axis; cross logical axis | `*-block` |
| logical edge | `s` | inline-start | `*-inline-start` |
| logical edge | `e` | inline-end | `*-inline-end` |
| logical edge | `u` | block-start | `*-block-start` |
| logical edge | `n` | block-end | `*-block-end` |

在当前设计中,`x` / `y` 永远表示 physical x / y axis 或 pair,不表示 logical inline / block。需要 logical axis 时使用 `a` / `c`;需要 physical side 时使用 `t` / `r` / `b` / `l`。

`u` / `n` 是 block-start / block-end 的记忆码,不是物理 up / down。它们会跟随 writing mode,所以在竖排文本中不一定对应视觉上的上/下。

## Token 形状

方向短码通常放在 family prefix 后面,形成 `family-direction:value`:

```txt
p-t:4
p-r:4
p-b:4
p-l:4

p-x:4
p-y:4
p-a:4
p-c:4

p-s:4
p-e:4
p-u:4
p-n:4
```

对应意图:

| Token 形状 | 意图 |
| --- | --- |
| `p-t:` | `padding-top` |
| `p-r:` | `padding-right` |
| `p-b:` | `padding-bottom` |
| `p-l:` | `padding-left` |
| `p-x:` | `padding-left` + `padding-right` |
| `p-y:` | `padding-top` + `padding-bottom` |
| `p-a:` | `padding-inline` |
| `p-c:` | `padding-block` |
| `p-s:` | `padding-inline-start` |
| `p-e:` | `padding-inline-end` |
| `p-u:` | `padding-block-start` |
| `p-n:` | `padding-block-end` |

Spacing、inset、radius side、CSS Borders 4 corner side、border line、overflow clip margin、scroll margin 和 scroll padding 已按完整方向码合同实现。旧的 `xs` / `xe` / `ys` / `ye` edge 形态以及 helper-level `is` / `ie` / `bs` / `be` logical side 形态不保留兼容 alias。Radius logical corner 与 CSS Borders 4 `corner` / `corner-shape` logical corner 使用 CSS logical corner 的 start/end pair 形态 `ss` / `se` / `es` / `ee`;旧的 `us` / `ue` / `ds` / `de` 和 `bs-is` / `bs-ie` / `be-is` / `be-ie` 组合形态不保留兼容 alias。

## Corner 组合

当属性族需要表达 CSS logical corner longhand 时,使用 CSS 属性名中的 start/end pair,而不是把 `u` / `n` edge code 与 `s` / `e` edge code 拼接。这样 token 后缀能直接对应 `border-start-start-radius`、`border-start-end-radius`、`border-end-start-radius`、`border-end-end-radius`。

| 组合 | 含义 | CSS 概念 |
| --- | --- | --- |
| `ss` | start + start | `start-start` corner |
| `se` | start + end | `start-end` corner |
| `es` | end + start | `end-start` corner |
| `ee` | end + end | `end-end` corner |

Radius 与 CSS Borders 4 corner 家族采用这套逻辑方向码后,对应 token 是:

```txt
radius-s:4x   /* inline-start corner pair */
radius-e:4x   /* inline-end corner pair */
radius-u:4x   /* block-start corner pair */
radius-n:4x   /* block-end corner pair */
radius-ss:4x  /* start-start logical corner */
corner-t:4x   /* corner-top */
corner-s:4x   /* corner-inline-start */
corner-tl:4x  /* corner-top-left */
corner-ss:4x  /* corner-start-start */
corner-t-shape:scoop  /* corner-top-shape */
corner-se-shape:scoop  /* corner-start-end-shape */
```

具体 token 是否成为 canonical,仍要由对应家族 spec 决定。当前已批准的 corner 组合是 `radius-ss:`、`radius-se:`、`radius-es:`、`radius-ee:`、`corner-t:` / `corner-r:` / `corner-b:` / `corner-l:`、`corner-s:` / `corner-e:` / `corner-u:` / `corner-n:`、`corner-tl:` / `corner-tr:` / `corner-br:` / `corner-bl:`、`corner-ss:` / `corner-se:` / `corner-es:` / `corner-ee:` 以及对应的 `corner-*-shape:`。

## 与现有实现的关系

已实现并 review-locked 的合同不能被这份词典直接覆盖:

- Spacing / sizing 曾通过人工检查并锁定;本页根据后续明确批准更新为新方向合同。未来再次修改 `p/m/i/space`、`a-size/c-size`、`contain-intrinsic-a-size/c-size` 前,仍必须先获得明确批准。
- Inset 当前使用 compact `i` prefix:`i-x:` / `i-y:` 表示 physical pair,`i-a:` / `i-c:` 表示 logical axis,`i-s:` / `i-e:` / `i-u:` / `i-n:` 表示 logical edge,`i-t:` / `i-r:` / `i-b:` / `i-l:` 表示 physical edge;直接 `top:` / `right:` / `bottom:` / `left:` 不作为 TeaCSS token 保留。
- Radius 当前使用 `radius-t:` / `radius-r:` / `radius-b:` / `radius-l:`、`radius-s:` / `radius-e:` / `radius-u:` / `radius-n:` 和 `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:`。
- CSS Borders 4 `corner` / `corner-shape` 当前使用 radius-style 短写:`corner-t:` / `corner-r:` / `corner-b:` / `corner-l:` 表达 physical side,`corner-s:` / `corner-e:` / `corner-u:` / `corner-n:` 表达 logical side,`corner-tl:` / `corner-tr:` / `corner-br:` / `corner-bl:` 表达 physical single-corner,`corner-ss:` / `corner-se:` / `corner-es:` / `corner-ee:` 表达 logical single-corner;`corner-*-shape:` 使用同一套后缀。完整方向属性名如 `corner-top:`、`corner-inline-start:`、`corner-top-left:` 不保留 alias。
- Border line、overflow clip margin、scroll margin 和 scroll padding 当前使用同一套全局 direction map:`x` / `y` 表示 physical axis / pair,`a` / `c` 表示 logical axis,`s` / `e` / `u` / `n` 表示 logical edge,`t` / `r` / `b` / `l` 表示 physical side。

这份词典的作用是给后续迁移和新家族提供一个集中参考:先区分 physical side、logical axis 和 logical edge,再由每个属性族决定是否采用以及是否迁移旧写法。Spacing、inset 和 radius side 的旧 `xs` / `xe` / `ys` / `ye`、旧 helper-level `is` / `ie` / `bs` / `be` logical side 写法,以及旧 radius corner `us` / `ue` / `ds` / `de` 已由对应 spec 明确移除;其他历史实现不会因为这份词典自动失效。

## 设计守则

- `b` 只表示 physical bottom,不表示 block。block axis 语义使用 `c`;block edge 语义使用 `u` 或 `n`。
- `x` / `y` 只表示 physical axis 或 pair,不表示 logical inline / block。
- `a` / `c` 只表示 logical inline / block axis。
- `s` / `e` 只表示 inline-start / inline-end logical edge。
- `u` / `n` 只表示 block-start / block-end logical edge。
- Logical corner pair 中的 `s` / `e` 是 CSS logical corner 属性名里的 start / end slot,只在 `ss` / `se` / `es` / `ee` 这种 corner 组合里成立。
- 支持 pair shorthand 的 family 中,`x` 表示 left + right,`y` 表示 top + bottom;不支持 pair shorthand 的 family 应使用对应 side token 或完整 CSS property term。
- 新短码不是自动全局开启。每个家族必须单独确认 canonical、移除项、兼容 alias、冲突合并和文档迁移。
