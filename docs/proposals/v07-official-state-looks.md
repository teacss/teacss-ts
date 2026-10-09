---
status: accepted
priority: P1
---

# Official 状态外观：只描述样子，不绑定触发器

## Status

- As of：2026-10-09，方向与范围已在对话中确认，规格为草稿，未实现。基线 `2dc4e220`，根版本 0.7.2。
- Works now：引擎已支持 `shortcut@条件`，外层条件作用于整个 shortcut，内部条件嵌套在外层之下。
  原型（见[规格 §2.4](../specs/official-state-looks.md#24-原型结论)）证明现有 `control-disabled`、
  `control-base`、`press-scale`、`modal--motion`、`modal--backdrop-motion` 都能由无触发器的外观
  组合而成，生成 CSS 逐字节相同。
- Next：按[规格](../specs/official-state-looks.md)与[计划](../plans/official-state-looks.md)实现。
- Known limits：首批只做四个外观；sheet 的四向滑入、菜单高亮留到第二批。

## Problem

Official 是结构层，颜色与 hover 一直由使用方写（全部 Official 源码只有 1 处 `@hover`）。
但 Official 把另外两类外观绑死在原生触发器上：

- 禁用外观绑在 `:disabled` 与 `[aria-disabled]` 上（`control-disabled`、`field-disabled`）。
- 进出场动效绑在 `[open]` 与 `@starting` 上（`modal--motion`、`sheet-motion`），toast 又另绑
  `[data-state=open]`，tooltip 同时写了 `[open]` 和 `[data-open]` 两份。

框架组件库用的是另一套触发器。Base UI 发 `data-disabled`、`data-starting-style`、
`data-ending-style`、`data-pressed`。teasim/react 因此把 Official 的数值抄了一遍：
61 处 `@data-disabled`、47 处 `@data-starting-style`、56 处 `@data-ending-style`、
28 处 `@data-pressed`；teasim/astro 也有 21 处 `opacity:64`、37 处 `@aria-disabled`、
20 处 `@starting`。Official 一调数值，两个仓库各漂一次。

[v01 跨框架提案](v01-official-cross-framework-styles.md)第 2 条原则已经说明：原生状态、真实
ARIA 与框架 data 状态各按自己的语义工作，不伪造 ARIA，也不生成所有写法的笛卡尔积。
缺的是让各框架接自己触发器时，外观本身仍只存一份。

## Proposed direction

**1. Official 提供无触发器的外观 shortcut。** 一个外观只写某个状态下的样子，不写触发它的
选择器。使用方按自己的框架追加条件：`look-dimmed@data-disabled`、
`look-faded-down@data-ending-style`、`look-pressed@active`。

**2. 一份来源，两种包装。** 外观是唯一存数值的地方。现有带原生触发器的名字改为由外观组合，
例如 `control-disabled` 变成 `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled`。
现有名字、输出 CSS 都不变，用快照证明等价。

**3. 外观里只允许两种条件。** `@motion-reduce`（含 `@motion-safe`）与 `@forced-colors` 是跟着
外观走的无障碍守卫，套上外层条件后嵌在它之下，使用方不必补。其余任何触发器不得出现在外观
定义里，由测试守住。

**4. 外观只含状态下变化的声明。** 过渡的属性、时长、曲线留在基础 shortcut 上，不进外观。
原型里把过渡放进外观会让它落到 `:active` 之下，输出就不等价了。

**5. 命名说样子，不说触发。** 名字以 `look-` 开头，后接外观本身：`look-dimmed`、`look-pressed`、
`look-faded`、`look-faded-down`。不出现 hover、open、disabled 等选择器词。

**6. 已内嵌的无障碍守卫与 `@sm` 几何不动。** `@motion-reduce` 54 处、`@forced-colors` 27 处、
`@focus-visible` 22 处是"默认就正确"的保证；`@sm` 91 处是窄屏 36 / 桌面 32 的几何决定。
两类都不是本提案要解决的问题，拆开只会让默认值变差。

## Scope

包含：

- Official commons 新增四个外观：`look-dimmed`、`look-pressed`、`look-faded`、`look-faded-down`。
- Official 重组为由外观组合、输出等价：`control-disabled`、`field-disabled`、`press-scale`、
  `modal--motion`、`modal--backdrop-motion`、`sheet-motion`、`toast-motion`、`tooltip-content--motion`。
- 守门：外观定义只含允许条件的测试；重组前后 CSS 等价的快照测试。
- Storybook commons/control 页增加外观样本；Skill 与升级指南记录 `外观@条件` 写法。

不包含：

- sheet 的四向滑入（`translate ±100%` 与 RTL 变体）、菜单与列表的高亮 / 选中外观，第二批。
- 任何颜色值、时长、位移数值的改变；任何现有名字的删除或改名。
- 引擎改动。原型证明现有引擎已满足需要。
- teasim/astro 与 teasim/react 的迁移，发布后由各自会话完成。
- 版本号由用户决定；对外是纯新增加等价重构。

## Rationale

- 放在 Official 而不是各框架自己声明 `@shortcut`：数值是 Official 的设计决定，分散到各框架正是
  现在抄漏的来源；放进 Official 后 Astro 与 React 各只接一行触发器。
- 让 Official 自己也由外观组合而成：否则 Official 内部和外观各存一份 `opacity:64`、`translate-y:2`，
  仍会漂；组合后只有一处，等价由快照证明。
- 不做"所有 shortcut 无条件化"：按条件类别清点后，只有禁用与进出场两类因框架而异；
  其余 200 余处条件拆开没有收益。
- 替代方案"Official 为每种触发器各出一份"（`@disabled`、`@aria-disabled`、`@data-disabled`）
  是 v01 明确拒绝的笛卡尔积，tooltip 两份 open 写法已经是它的雏形。

## Open questions

- 第二批何时做：sheet 滑入需要四向与 RTL 共八个外观或一个带参数的方案，菜单高亮需要先确认
  Official 现有的高亮写法。
- `vis:hidden` 与 `pointer-events:none` 是否值得一个"不可交互"外观；首批不做，看消费端是否重复。
