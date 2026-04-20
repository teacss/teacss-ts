# Selector Blocks

## 状态

Draft。本文用于把 TeaCSS v0 里和 pseudo 相关的需求整理成一套清晰的公共语法说明，并且把 `preset-standard` 当前 `pseudo.ts` 已实现的能力作为覆盖下限。

换句话说，这份文档不只讨论一个理想化的“高频子集”，而是要能够完整承接当前已经存在的 pseudo surface：

- 内建 pseudo class 和 pseudo element
- 参数化结构 pseudo
- `not` / `is` / `where` / `has` 这类 pseudo function
- `group` / `peer` / `parent` / `previous` 四类关系 pseudo
- `part-[...]`

## 要解决的问题

TeaCSS v0 希望继续保持 property-first：声明体始终是 `property:value`，并且 `:` 在声明内部只承担 key/value 分隔的职责。

这意味着下面这类不断扩张的 prefix 语法不适合作为 v0 的主公开表面：

```txt
hover:bg:red
group-hover:bg:red
parent-has-hover:bg:red
part-[header]:p:1x
```

如果继续沿着 prefix pseudo 变体扩展，语法会越来越像一套 selector DSL，和 TeaCSS 想保留的 `property:value` 心智逐渐脱节。

因此，v0 的方向是：把 selector 语义从声明 token 上拿出来，放进单独的 block head；声明 body 仍然保持普通 TeaCSS 声明。

## 结论

TeaCSS v0 采用 selector block 作为统一外壳，专门表达“这一组声明在什么 selector 语义下生效”。

核心约束如下：

- `:` 只用于 `key:value` 声明。
- selector 语义只出现在 block head，不进入 declaration token。
- block head 需要无损覆盖当前 pseudo 实现，而不是只覆盖 `hover` / `focus` 这类高频例子。
- `group`、`peer`、`parent`、`previous` 都是一等公民的关系 block family。
- 关系标签使用 `/label`，并且挂在完整 block head 上。
- 参数化 block 使用 `-[param]`。
- 参数槽只承载稳定、边界清晰的参数，或明确列入白名单的 selector-function 参数。

## 语法总形态

TeaCSS v0 的 selector block 可以概括为下面几类 head：

```txt
<pseudo>(...)
<pseudo-fn>-<pseudo>(...)
<pseudo-fn>-[<selector>](...)
<pseudo>-[<param>](...)

<relation>-<pseudo>(...)
<relation>-<pseudo>/<label>(...)
<relation>-<pseudo-fn>-<pseudo>(...)
<relation>-<pseudo-fn>-<pseudo>/<label>(...)
<relation>-[<selector>](...)
<relation>-[<selector>]/<label>(...)

part-[<name>](...)
```

其中：

- `pseudo-fn` 当前是 `not` / `is` / `where` / `has`。
- `relation` 当前是 `group` / `peer` / `parent` / `previous`。
- `(...)` 内部始终是普通 TeaCSS `key:value` 声明。
- `/label` 始终挂在完整 head 后面，而不是插进中间层级。

## 1. 内建 pseudo block

最基础的一层是直接把当前实现里的内建 pseudo class 和 pseudo element 暴露为 block head。

示例：

```txt
hover(bg:red)
focus-visible(ring:2)
checked(bg:primary)
placeholder-shown(opacity:60)
open(display:block)

before(content:[""] display:block)
after(content:[""])
first-letter(c:red)
first-line(c:slate-7)
placeholder(c:gray)
file(cursor:pointer)
details-content(display:block)
selection(bg:yellow)
marker(c:red)
backdrop(bg:black/60)
```

当前实现覆盖的内建 pseudo class / element 集合如下。

位置与链接：

- `any-link`
- `link`
- `visited`
- `target`
- `open`

表单状态：

- `default`
- `checked`
- `indeterminate`
- `placeholder-shown`
- `autofill`
- `optional`
- `required`
- `valid`
- `invalid`
- `user-valid`
- `user-invalid`
- `in-range`
- `out-of-range`
- `read-only`
- `read-write`

内容、交互与结构状态：

- `empty`
- `focus-within`
- `hover`
- `focus`
- `focus-visible`
- `active`
- `enabled`
- `disabled`
- `popover-open`
- `root`
- `first`
- `last`
- `only-child`
- `first-of-type`
- `last-of-type`
- `only-of-type`
- `even`
- `odd`
- `even-of-type`
- `odd-of-type`

内建 pseudo element：

- `first-letter`
- `first-line`
- `before`
- `after`
- `placeholder`
- `file`
- `details-content`
- `backdrop-element`
- `backdrop`
- `selection`
- `marker`

这里有几个实现层面的特殊点需要在文档里保留：

- `open` 当前对应 `[open]`，不是普通 `:open`。
- `selection` 和 `marker` 是多目标 pseudo，会生成多条 selector。
- 当前实现里同时存在 `backdrop` 和 `backdrop-element` 两个入口；如果后续要收敛公共语法，可以选一个作为规范写法，另一个保留为兼容别名。

## 2. 参数化与函数 pseudo block

第二层覆盖两类能力：结构型参数 pseudo 和 selector-function pseudo。

结构型参数 pseudo：

```txt
nth-[2n+1](bg:red)
nth-last-[2](opacity:60)
nth-of-type-[odd](bg:slate-5)
nth-last-of-type-[2n](c:red)
```

当前实现覆盖：

- `nth-[<an+b>]`
- `nth-last-[<an+b>]`
- `nth-of-type-[<an+b>]`
- `nth-last-of-type-[<an+b>]`

为了兼容当前实现，数字 shorthand 也已经存在，例如：

```txt
nth-2(bg:red)
nth-last-3(opacity:60)
```

如果后续要把公共 block 语法收敛到更统一的外形，推荐文档与示例优先使用 `-[...]` 形式，但兼容层仍然需要覆盖现有数字写法。

selector-function pseudo：

```txt
not-hover(opacity:60)
is-focus-visible(ring:2)
where-[.dialog](p:1x)
has-[.active](border:red)
```

当前实现覆盖的 function 集合：

- `not`
- `is`
- `where`
- `has`

每个 function 当前都支持两种输入：

- `fn-<pseudo>`，例如 `not-hover(...)`
- `fn-[<selector>]`，例如 `has-[.active](...)`

当前实现里，function pseudo 包装的是 pseudo class 或 bracket selector，不直接包装 pseudo element。

## 3. 关系 block

第三层是 tagged relation pseudo。这里不能只停留在 `group-*` 和 `peer-*`，因为当前实现已经完整覆盖了四个 family：

- `group-*`
- `peer-*`
- `parent-*`
- `previous-*`

这四个 family 都是一等公民，语法能力也应该保持对称。

当前实现里，relation block 承接的是 pseudo class、function pseudo 和 arbitrary selector，不直接承接 pseudo element。

直接 pseudo：

```txt
group-hover(bg:red)
peer-focus(border:red)
parent-active(opacity:80)
previous-disabled(cursor:not-allowed)
```

带 label：

```txt
group-hover/card(bg:red)
peer-focus/field(border:red)
parent-hover/panel(bg:slate-2)
previous-active/item(opacity:80)
```

function pseudo：

```txt
group-has-hover(bg:red)
peer-not-disabled(opacity:50)
parent-has-hover(border:red)
previous-is-focus-visible(ring:2)
```

arbitrary selector：

```txt
group-[.is-open](bg:red)
peer-[data-state=open](opacity:100)
parent-[.layout-ready](display:block)
previous-[.is-open]/item(border:red)
```

关系语义当前与实现保持一一对应：

- `group-*` 表示带有 `.group...` 前缀的祖先关系，组合符为后代空格。
- `peer-*` 表示带有 `.peer...` 前缀的前置同级关系，组合符为 `~`。
- `parent-*` 表示带有 `.parent...` 前缀的直接父级关系，组合符为 `>`。
- `previous-*` 表示带有 `.previous...` 前缀的相邻前一个同级关系，组合符为 `+`。

这里的关键结论是：relation family 并不是一个只覆盖少量高频名字的小 allowlist。当前实现里，这四个 family 会复用基础 pseudo class 集合、pseudo function 和 arbitrary selector 入口，因此文档也必须按这个能力边界来写。

## 4. Part block

`part` 也属于当前 pseudo surface 的一部分，需要单独保留为一等 block：

```txt
part-[header](p:1x)
part-[icon](size:4)
```

当前实现覆盖：

- `part-[<name>]`

这里的参数不是开放式 selector，而是稳定的 part 名。

## 不纳入 v0 核心语法的内容

下面这些能力仍然不进入 v0 的公共 selector block 语法面：

- prefix 风格 pseudo 语法，例如 `hover:bg:red`
- 嵌套 selector block，例如 `group(hover(bg:red))`
- 开放式、无限扩张的 relation family 命名，而不是明确列出的 `group` / `peer` / `parent` / `previous`
- 不受约束的任意顶层 selector block，而不是当前已经明确列出的 function / relation arbitrary 入口

这个边界很重要：TeaCSS v0 需要的是一套小而稳定、但又能完整覆盖当前实现能力的 selector 包装语法，而不是重新发明一套完整 selector 语言。

## 降级与实现策略

这套公共 block 语法可以在提取或生成前，先降级到当前内部 pseudo 实现。

示例：

```txt
hover(bg:red p:1x)
=> hover:bg:red hover:p:1x

not-hover(opacity:60)
=> not-hover:opacity:60

group-hover/card(bg:red)
=> group-hover/card:bg:red

parent-has-hover(border:red)
=> parent-has-hover:border:red

previous-[.is-open]/item(opacity:80)
=> previous-[.is-open]/item:opacity:80

nth-[2n+1](bg:red)
=> nth-[2n+1]:bg:red

part-[header](p:1x)
=> part-[header]:p:1x

has-[.active](border:red)
=> has-[.active]:border:red
```

这样做的好处是：

- 对外可以提供更干净的 v0 block 语法。
- 对内暂时继续复用现有 pseudo engine。
- `group` / `peer` / `parent` / `previous` 可以在同一套 lowering 逻辑里统一处理。
- 迁移成本可控，不需要一次性重写整条内部链路。

## 为什么是这个方向

- 它保住了 `key:value` 作为核心声明模型。
- 它把当前已经存在的完整 pseudo.ts 能力面都纳入了同一套 block 语法，而不是只挑选一小部分高频案例。
- 它让 `group`、`peer`、`parent`、`previous` 四类关系写法保持对称。
- 它让 label、parameter、function argument 在视觉上保持明确区分。
- 它为 v0 到当前实现之间提供了现实、无损的 lowering 路径。