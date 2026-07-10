# 渐变体系现状

状态：当前实现

日期：2026-07-10

关联：

- [渐变装配规范](../specs/v00.01-gradient-assembly.md)
- [渐变表面组件规范](../specs/v00.02-gradient-surface-components.md)
- [Mask gradient 重构讨论](mask-gradient-refactor-discussion.md)

## 1. 能力边界

当前 generated gradient 体系服务于两个表面：

- `bg-g:*` 生成 `background-image`。
- `border-g:*` 生成 `border-image-source`，并提供 primitive `border-image-slice:1`。

支持六种类型：

```txt
linear
radial
conic
repeating-linear
repeating-radial
repeating-conic
```

每个表面当前只装配一层 generated gradient。Mask gradient 使用独立体系，不读取 background/border 的组件、色标、内部状态或覆盖关系。

## 2. 公开语法总览

| 用途 | 全局共享 | Background | Border |
|---|---|---|---|
| 选择类型 | — | `bg-g:<type>` | `border-g:<type>` |
| 设置组件 | `g-<component>:<value>` | `bg-g-<component>:<value>` | `border-g-<component>:<value>` |
| 设置 stop 字段 | `g-<index>-<field>:<value>` | `bg-g-<index>-<field>:<value>` | `border-g-<index>-<field>:<value>` |
| 禁用 stop | `g-<index>:none` | `bg-g-<index>:none` | `border-g-<index>:none` |

`bg-g:` / `border-g:` 中 `g` 后面的冒号表示 generated gradient 类型入口；`bg-g-` / `border-g-` 中 `g` 后面的短横线表示表面覆盖层。两者前缀相近，但职责不同。

只有类型 token 生成最终渐变图像。组件与 stop token 只写入三层状态：共享 `g-*`、background `bg-g-*` 和 border `border-g-*`。

当前组件：

| 组件 | 适用类型 | 作用 |
|---|---|---|
| `g-to:<side-or-corner-or-angle>` | linear / repeating-linear | 线性方向或带单位角度 |
| `g-from:<angle>` | conic / repeating-conic | 锥形渐变起始角度 |
| `g-at:<position>` | radial / conic 及 repeating 类型 | 中心位置 |
| `g-shape:<shape-or-size>` | radial / repeating-radial | 径向形状或尺寸 |
| `g-in:<color-space>` | 全部类型 | 色彩插值空间 |

`g-to:*` 是 linear direction 的唯一入口，同时接受 `right`、`top-left` 等方向和 `45deg`、`0.5turn` 等角度。Indexed stop 的 `g-<index>-angle:*` 表达 conic stop 位置，不属于 linear direction 组件。

四个几何组件都接受 TeaCSS CSS variable 与 `|fallback`：

```txt
g-to:$direction|45deg
g-from:$angle|45deg
g-at:$position|center
g-shape:$shape|circle
```

`g-to:$direction` 读取完整 linear direction 片段，变量值可以是 `to right` 或 `45deg`；因此方向与角度继续共用 `g-to:`，不新增或改名组件。`g-from:` 与 `g-at:` 分别在变量外保留 `from` 与 `at` 语法。`g-shape:` 读取完整 radial geometry，不拆分 shape 与 size。

示例：

```txt
bg-g:linear g-to:right g-0-color:teal-500 g-9-color:pink-500
bg-g:linear g-to:45deg g-0-color:teal-500 g-9-color:pink-500
border-g:radial border-g-shape:circle border-g-at:center
border-g:conic border-g-from:90deg
```

单独使用组件或 stop token 只写入内部状态，不会生成可见渐变。

## 3. 覆盖模型

每个表面按以下顺序读取组件和色标字段：

```txt
当前表面覆盖层
-> 全局共享层
-> 当前表面默认值或省略的 CSS 片段
```

例如：

```txt
g-to:right
bg-g-to:left
```

background 使用 `left`，border 继续使用共享的 `right`。全局层与两个表面覆盖层拥有独立状态，token 顺序不会改变表面覆盖层优先于全局层的读取关系。

## 4. Indexed stops

支持索引 `0` 至 `9`，字段与 index 使用独立的 dash segment：

```txt
g-<index>-color:<color>
g-<index>-position:<length-percentage>
g-<index>-angle:<angle-percentage>
g-<index>:none
```

表面覆盖使用同一结构：

```txt
bg-g-5-color:amber-400
bg-g-5-position:50%
border-g-5-angle:180deg
border-g-5:none
```

字段语义：

- `color` 设置颜色，并同时激活 linear/radial 的 `position` fragment 与 conic 的 `angle` fragment。
- `position` 接受长度、百分比或 CSS variable，只激活 linear/radial stop state。
- `angle` 接受角度、百分比或 CSS variable，只激活 conic stop state。
- Percentage 与 CSS variable 保持在显式指定的 domain，不进行跨字段推断。
- 同一 index 与 scope 中的 `position` 和 `angle` 可以共存。

默认与启用规则：

- Index `0` 与 `9` 默认启用，默认位置分别为 `0%` 与 `100%`。
- Index `1` 至 `8` 在写入任一有效字段后启用。
- 任意 index 都可以用 `g-<index>:none` 禁用；表面形式只影响对应表面。
- 表面字段按相同的 surface -> global -> default 顺序读取。

普通两色渐变不需要显式位置：

```txt
bg-g:linear g-0-color:teal-500 g-9-color:pink-500
```

同一共享 index 可以同时服务不同类型的表面：

```txt
bg-g:linear
border-g:conic
g-5-position:20px
g-5-angle:180deg
```

background 的 index 5 使用 `20px`，border 的 index 5 使用 `180deg`。

## 5. 合并与冲突

- 同一 scope、condition 和 component 使用 later-token-wins。
- 同一 scope 中的 `g-to:right` 与 `g-to:45deg` 属于同一个 linear direction 组件。
- 全局层、background 覆盖层与 border 覆盖层互不删除。
- 同一 scope、index 和 field 使用 later-token-wins。
- 同一 index 的 `color`、`position` 与 `angle` 是不同 field，可以共存。
- `none` 与同一 scope 和 index 的全部字段冲突，later-token-wins。
- Background 与 border 的组件和 source state 相互独立。
- 同一表面的 generated gradient type 后写覆盖先写。

代表性结果：

| Tokens | Background | Border |
|---|---|---|
| `g-5:none bg-g-5-color:red-500` | index 5 启用，red | index 5 禁用 |
| `g-5-color:red-500 bg-g-5:none` | index 5 禁用 | index 5 启用，red |
| `g-5-color:red-500 bg-g-5-color:blue-500` | index 5 启用，blue | index 5 启用，red |

## 6. 输出与内部状态

- Generated gradient type token 负责最终 `background-image` 或 `border-image-source` 装配。
- 组件与 stop token 只写实现拥有的 CSS custom properties。
- 内部 owner 顺序保持 `--T-g-*`、`--T-g-bg-*`、`--T-g-border-*`。
- 色彩插值状态分别使用 `--T-g-in`、`--T-g-bg-in` 与 `--T-g-border-in`。
- Stop position 内部状态使用 `position` 与 `angle` 两个 domain。
- 组件状态通过 `@property` 注册为 `inherits:false`，不使用依赖主题的 `initial-value`。
- Surface override -> global -> default fallback chain 在最终装配时生效。
- 普通 `bg-image:*`、`border-image:*` 与 `border-image-source:*` 不参与组件装配，但与 generated source owner 按既有 merge 规则竞争。

## 7. Storybook 说明边界

`standard/gradients` 使用三个 Story，避免公共 token 在两个表面页面重复出现：

- `common-gradient`：只说明 background 与 border 共用的 `g-*` 组件和 `g-0 ... g-9` indexed stops，并展示同一元素复用共享状态的场景。
- `background-gradient`：只说明 `bg-g:*` 类型和 `bg-g-*` background 覆盖层。
- `border-gradient`：只说明 `border-g:*` 类型和 `border-g-*` border 覆盖层。

表面示例可以组合共享 `g-*` token 来生成实际渐变，但共享 token 的完整 Token reference 只出现在 `common-gradient`。

## 8. 当前不支持的语法

以下形式不属于当前 generated background/border gradient 体系：

```txt
g-angle:45deg
g-5-at:50%
g-5-offset:50%
g-5:<color>_<position>
g-to/bg:right
g-5/border:none
bg-g-to/linear:right
mask-g-*
```

`mask-g-*` 仅表示独立 mask 方案中的候选命名，不是当前 background/border gradient 的扩展或共享层。
