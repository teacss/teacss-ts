---
status: accepted
priority: P1
---

# Official 状态外观：只描述样子，不绑定触发器

## Status

- As of：2026-10-09，方向、范围、四个名字与"删除不合规名字"的要求已确认；
  [规格](../specs/official-state-looks.md)已接受，未实现。基线 `2dc4e220`，根版本 0.7.2。
- Works now：引擎已支持 `shortcut@条件`，外层条件作用于整个 shortcut，内部条件嵌套在外层之下。
  原型（规格 §2.4）证明现有 `control-disabled`、`control-base`、`press-scale`、`modal--motion`、
  `modal--backdrop-motion` 都能由无触发器的外观组合而成，生成 CSS 逐字节相同。
- Next：按[计划](../plans/official-state-looks.md)实现；版本由用户决定。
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

**2. 只是"外观绑触发器"的公共名字直接删除，不留兼容层。** `control-disabled`、`field-disabled`、
`press-scale` 的全部内容就是一个外观加原生触发器，新规则下没有存在理由。删除，不设别名，
不设弃用期；升级指南给出替代写法。产品尚未大规模应用，现在打磨比以后背着兼容包袱便宜。
Official 组件内部改用私有、不注册的数组，组件输出不变。

**3. 组件的动效修饰符保留名字，改为由外观组合。** `modal--motion`、`sheet-motion`、`toast-motion`
等是组件对自己原生状态的完整进出场编排，过渡必须留在基础上，删除会让每个原生用户重写十来个
token。它们不是兼容层，是组件默认值；重组后数值只存在外观里一份。

**4. 外观里只允许两种条件。** `@motion-reduce`（含 `@motion-safe`）与 `@forced-colors` 是跟着
外观走的无障碍守卫，套上外层条件后嵌在它之下，使用方不必补。其余任何触发器不得出现在外观
定义里，由测试守住。

**5. 外观只含状态下变化的声明。** 过渡的属性、时长、曲线留在基础上。原型里把过渡放进外观会让
它落到 `:active` 之下，松开时没有动画，输出也不等价。

**6. 命名说样子，不说触发。** `look-dimmed`、`look-pressed`、`look-faded`、`look-faded-down`。
不出现 hover、open、disabled 等选择器词。

**7. 已内嵌的无障碍守卫与 `@sm` 几何不动。** `@motion-reduce` 54 处、`@forced-colors` 27 处、
`@focus-visible` 22 处是"默认就正确"的保证；`@sm` 91 处是窄屏 36 / 桌面 32 的几何决定。
两类都不是本提案要解决的问题，拆开只会让默认值变差。

## Scope

包含：

- Official commons 新增四个外观：`look-dimmed`、`look-pressed`、`look-faded`、`look-faded-down`。
- 删除 `control-disabled`、`field-disabled`、`press-scale`；引用它们的 14 个组件改用私有数组，输出不变。
- 五个动效修饰符重组为由外观组合，输出不变。
- 守门：外观纪律测试；19 个名字的 CSS 等价快照；既有 guardrails 改写。
- Storybook commons/control 与 btn 页样本、preset README 清单、Skill、升级指南。

不包含：

- sheet 的四向滑入、菜单与列表的高亮 / 选中外观，第二批。
- 任何颜色值、时长、位移数值的改变；引擎改动。
- teasim/astro 与 teasim/react 的迁移，发布后由各自会话完成。
- 版本号由用户决定；删除三个公开名字是破坏性变更。

## Rationale

- 放在 Official 而不是各框架自己声明 `@shortcut`：数值是 Official 的设计决定，分散到各框架正是
  现在抄漏的来源；放进 Official 后 Astro 与 React 各只接一行触发器。
- 删而不是保留：保留三个名字只服务兼容，而每保留一个就多一处"同一外观两种写法"，正是本提案
  要消灭的东西。用户 2026-10-09 明确要求不为兼容积累技术债务。
- 让 Official 内部也由外观组合：否则 Official 内部和外观各存一份 `opacity:64`、`translate-y:2`，
  仍会漂；等价由快照证明。
- 不做"所有 shortcut 无条件化"：按条件类别清点后，只有禁用与进出场两类因框架而异；
  其余 200 余处条件拆开没有收益。
- 替代方案"Official 为每种触发器各出一份"（`@disabled`、`@aria-disabled`、`@data-disabled`）
  是 v01 明确拒绝的笛卡尔积，tooltip 两份 open 写法已经是它的雏形。

## Open questions

- 第二批何时做：sheet 滑入需要四向与 RTL 共八个外观或一个带参数的方案，菜单高亮需要先确认
  Official 现有的高亮写法。
- 按压的替代写法有五个 token；是否增加 `transition-scale` 公共件，见规格 §7。
