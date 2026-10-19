---
status: accepted
priority: P1
---

# Official 清理：状态归外观、形状归修饰符、密度归上下文

## Status

- As of：2026-10-09，已实现，未发布；2026-10-10 版本定为 0.8.0。[规格](../specs/official-looks-modifiers-density.md)完成，
  偏差记录在规格 §10。
- Works now：v07 的原型已证明 shortcut 内可嵌套 `shortcut@条件`；本提案的原型证明变量驱动的控件几何、
  对象体的上下文类、Standard 的 `@in-data-*`、`@group-aria-[…]`、`@peer-data-*` 关系条件都能编译。
- Next：用户定版本后发布；teasim 会话迁移消费端（astro 用到 sheet 方向、`focus-ring--inset`、`join--block` 等，react 有大量 `@data-*` 可改用外观）。
- Known limits：祖先的原生 `[open]` 没有 `@in-open` 形式（`open` 是主体别名，不是关系状态），
  使用方写任意选择器 `@[[open]_&]`；子元素方向的触发器只能写进 `:has()`。

## Problem

v07 处理了禁用与进出场两类外观。对 Official 全部 421 个 shortcut 清点后，同一个问题还散在五处：

1. **六个焦点环名字**（`focus-ring`、`--flat`、`--inset`、`focus-shadow`、`--flat`、`--within`）每个 token
   都挂 `@focus-visible` 或 `@focus-within`，与 `control-disabled` 同构；`focus-shadow-within` 与
   `focus-shadow` 只差触发器。teasim/react 有 192 处 `@focus-visible`，是消费端最多的触发器。
2. **同一外观为两套触发器各写一份。** `tooltip-content--motion` 为 `@open` 和 `[data-open]` 各写 3 条；
   `collapse`、`collapse-content`、`collapse-icon` 为 `[open]` 和 `[data-open]` 共写 8 条重复；
   `checkbox`、`radio`、`toggle`、`rating` 把原生与 ARIA 捆在 `[&:is(:checked,[aria-checked=true])]` 里，
   框架的 `data-checked`（teasim/react 25 处）挂不上。
3. **Official 自造或替框架选定的触发器。** `data-avatar-hidden`、`data-active`、`data-dragover`；
   `toast-motion` 整个绑在 Radix 的 `[data-state=open]` 上；`modal`、`sheet` 把原生 `<dialog>` 的
   `d:none` / `d:grid@open` 写进基础，框架 Dialog 没有 `[open]` 属性，用 `modal` 就被藏掉。
4. **修饰符没有准入规则。** 85 个修饰符里绝大多数是方向、位置、模式、部件结构，使用方写不出来
   （子部件选择器、RTL、耦合几何、`[.x&]` 特异性）；但也有几个只是根元素上两三个普通 utility。
5. **六个 `--compact` 修饰符是额外的心智负担。** 使用方要记住哪个组件有紧凑版，并逐个控件加；
   还要知道基础高度是一对带断点的声明，单写 `min-h:6` 压不过 `min-block-size:8@sm`。

## Proposed direction

**1. Official 的三类名字各有边界。** 组件与部件描述结构；修饰符描述形状（方向、位置、模式、部件结构）；
外观描述某个状态下的样子。Official 不绑定物理色板，只引用角色台阶；色板仍由入口与 `<html>` 选择。外观本身不绑定触发器。
0.8.5 的材质和按钮变体按此规则组合角色颜色，见 [Geist 规格](../specs/geist-alignment.md)。

**2. 外观可以带目标，不能带触发。** `@::before`、`@>svg`、`@[.card&]` 说"在哪"，允许；伪类与属性选择器
说"何时"，禁止。跨元素的触发器由使用方用 Standard 的关系条件写：`@in-data-open`、
`@group-aria-[checked=true]`、`@peer-data-checked`，祖先原生 `[open]` 写 `@[[open]_&]`，子元素方向写
`@[&:has(>input:disabled)]`。`focus-proxy` 因此删除：它的触发器在 `:has()` 里的子元素上，无法从外层注入。

**3. 两层外观。** 跨组件的用 `look-*` 公共件（焦点环三个加偏移变体、`look-shown`、四个 `look-offscreen-*`）；
组件自己的状态用 `组件--状态` 修饰符（`checkbox--checked`、`radio--checked`、`toggle--checked`、
`collapse--open`、`breadcrumb-link--current` 等），由使用方条件化，组件内部用它组合原生触发器。

**4. 删除预置触发器与笛卡尔积。** 四个"默认隐藏、某状态显示"的指示器、自造 data 属性、tooltip 与 collapse
的双份写法全部删除；`toast-motion` 改为无触发器的基础加外观；`modal`、`sheet` 的显示切换移出基础，
原生样本自己写 `d:none d:grid@open`。

**5. 修饰符准入：删小修饰符，留几何修饰符。** 保留条件至少满足一条：目标到子部件或兄弟；含 RTL 或条件；
绑定 3 条以上耦合几何；或属于一个位置家族（家族整体保留）。只是根元素上两三个普通 utility 的删除：
`carousel-control--top`、`--bottom`，`toast--top`、`--middle`、`--bottom`。

**6. 密度是上下文，不是修饰符。** 删除六个 `--compact`，新增一个 `compact` 类。控件几何改读 Official 内部
自定义属性并带默认值；`compact` 只把这组属性设成 24px 档。设在表格或工具栏上，里面全部控件一起变；
设在单个控件上只它变。这是 v06"靠类切换"的延续，不是被拒绝的乘数。

**7. 数值只存一份。** 四个动效编排共用 `transition-overlay`；六个 reset 与控件形状的重复片段收成私有数组。

## Scope

包含：

- 外观：三个焦点环外观及偏移变体、`look-shown`、四个 `look-offscreen-*`；组件级状态外观约 10 个。
- 删除公开名字：`focus-ring` 系三个、`focus-shadow` 系三个、`focus-proxy`、六个 `--compact`、
  `carousel-control--top/--bottom`、`toast--top/--middle/--bottom`，共 19 个。
- 删除预置触发器：指示器 4 处、自造 data 属性 4 处、tooltip 与 collapse 双份 11 条、
  `checkbox`/`radio`/`toggle`/`rating` 的原生加 ARIA 捆绑改为外观组合、`modal`/`sheet` 显示切换 4 条。
- `toast-motion` 重做；`transition-overlay`；sheet 八个方向改由四个外观组合。
- `compact` 上下文；`control-base`、`field-base`、`input-shell`、`select`、`tab`、`pagination-link` 的
  几何改为变量驱动。
- 守门：外观与修饰符两条纪律测试、删除名断言、字节等价夹具（不涉及变量的名字）、
  浏览器实测（涉及变量的控件三档高度）。
- Storybook、preset README、Skill、升级指南。

不包含：

- 任何颜色值、时长、位移数值的改变；引擎改动。Standard 不新增 `@in-[attr]` 或主体级 `@has-[…]`，
  等消费端出现重复再提。
- 高亮 / 选中的颜色外观：颜色归使用方。
- 消费端迁移，发布后由 teasim 会话完成。teasim/astro 用了 14 种修饰符（`join--block` 42 处、
  sheet 方向 18 处、modal 动效 13 处、`focus-ring--inset` 5 处）；teasim/react 只用 `textarea--autosize`。

## Rationale

- 不删几何修饰符：删掉它们，使用方要重写子部件选择器、RTL 翻转和 15 到 17 个 token 的 sheet 方向，
  正是外观工作要消灭的那种抄写。teasim/astro 的 18 处 sheet 方向就是会被抄坏的地方。
- 删 `--compact` 而不是保留：它满足"几何修饰符"的保留条件，但用户明确判断它是额外心智负担。
  上下文把六个名字变一个，对所有控件、所有容器写法相同，并消除 `@sm` 陷阱。
- 关系条件放 Standard 而不是 Official：父、祖先、兄弟三个方向 Standard 已有，关系与触发器天然在一个
  token 里；Official 预置父子选择器只会再造一套触发器。
- 不做 `@has-[…]` 引擎特性：只有 `focus-proxy`、`toggle`、`dropzone` 三处是子元素方向，
  任意选择器已够用；没有证据就不加语法。

## Open questions

- `compact` 下 `pagination-link` 的水平内距从 6px 归一为 8px（共用 `--control-p-inline`），
  规格按归一处理，如需保留 6px 需单独变量。
- `toast--top/--bottom` 删除后安全区值 `max(1rem, env(safe-area-inset-top))` 只在文档里，
  如消费端反复抄写，可考虑 Standard 的命名 inset 值。
