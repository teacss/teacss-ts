---
status: accepted
priority: P2
---

# Official 圆角规范：三类、同心，样本只用 Official 的面

## Status

- As of：2026-10-09，`/design` 评审结论已确认；[规格](../specs/official-radius-rules.md)已接受，未实现。
  基线 `bcd951ac`，根版本 0.7.2，v07 至 v09 已实现。
- Works now：Official 源码守住了 v06 的三类（`rd:2x` 15 处、`rd:1x` 10 处、`rd:4x` 8 处，无 5x、6x）。
- Next：按[计划](../plans/official-radius-rules.md)实现；版本由用户决定。
- Known limits：只覆盖 Official 与 Storybook；Standard 刻度与 `--T-radius-factor` 不变。

## Problem

用户反馈"很多地方的圆角用得不专业"。评审结论：刻度与三类分法是对的，不专业来自两处。

1. **Storybook 把样本框在 16px 或 12px 圆角里。** 外壳 `Specimen` 每张卡用 `rd:$radius-6x`（16px），
   15 个 story 文件的 FRAME、SURFACE、BAND、PANEL 常量写 `rd:6x` 或 `rd:$radius-5x`。数据表、列表、
   导航栏都套着 16px 圆角，而组件的面是 8px。使用方照样本抄，抄出的是消费级 App 的形状。
2. **弹层内部不同心。** `dropdown-panel` 与 select 的 picker 是 8px 圆角、4px 内距，里面的
   `menu-action`、`listbox-option`、select 选项是 3px。按"外半径 = 内半径 + 内距"，内层应为 4px；
   3 + 4 对不上 8，悬停高亮的角与面板的角不平行。菜单与列表框的样本还用手写的 12px PANEL 包裹，
   演示了一个 Official 里不存在的面。

另有三处拼法不一：正方形画圆有 `rd:50%`、`rd:9999px`、`rd:100%` 三种写法；样本里 8px 同时写作
`rd:4x`（23 处）与 `rd:$radius-4x`（26 处）；Skill 的 `standard.md` 写 tab 是 3px，代码是 4px。

## Proposed direction

六条规则，写进 Official 规格、README 与 Skill：

1. **三类不变。** 控件 `rd:2x` 4px，小件 `rd:1x` 3px，面 `rd:4x` 8px；胶囊 `rd:9999px`；正方形画圆
   `rd:50%`。Official 源码与样本不出现 5x、6x。
2. **同心。** 内层紧贴外层、内距不超过 8px 时，外半径 = 内半径 + 内距 + 边框。内距超过 8px 的两层
   各守各的类。`tab-list`（6px，内距 2px 包 4px 的 tab）是唯一记录在案的例外。
3. **弹层内的 32px 行是控件。** `menu-action`、`listbox-option`、select 选项用 4px；`tree-row`
   （24px 高）仍是小件 3px。
4. **拼法唯一。** 标记里写 `rd:Nx`，`$radius-*` 只在 CSS 模板中出现。
5. **样本只用 Official 的面。** 包裹组件的框用 `surface-card`、`surface-panel`、`dropdown-panel`，
   不再在常量里手写圆角。
6. **守门。** 一条故事圆角纪律测试守 1、4、5；Official 的圆角测试加入第 3 条的三个名字。

## Scope

包含：Official 源码 5 处（三个弹层行、`radio`、`status`）；Storybook 外壳 `Specimen` 与 `CodePanel`；
15 个 story 文件的框常量与 menu、listbox 样本的包裹；样本 `$radius-*` 统一为 `rd:Nx`；README、Skill
（`standard.md` 的 tab 描述，`design.md` 的画圆写法）；v06 规格 §6 的三类表补注；新增纪律测试。

不包含：Standard 刻度；`--T-radius-factor`；Concepts 与 Standard 区的营销式页面
（`Introduce`、`LibraryOverview`、`SiteFrame`、`DemoCanvas`、`RuleTokenGallery` 的 6px 卡片属于站点外观，
不教组件形状）；`rd:0` 的覆盖演示（故意的教学样本）；消费端迁移。

## Rationale

- 刻度不改：3 / 4 / 6 / 8 / 12 / 16 与 Radix Themes 的 radius-1 至 radius-6 逐级相同，问题不在刻度。
- 弹层行归控件而不是放宽同心规则：它们与控件同高（32px）、同为可点击的行，4px 让它们与按钮、输入框
  在同一张面板里读成一族。
- 画圆统一 `rd:50%`：Official 已有三处是 50%，`9999px` 在非正方形上会变成胶囊，用它画圆依赖元素恰好是
  正方形，读者看不出意图。
- 样本跟随组件：Storybook 是使用方抄写的范本，范本的形状就是产品的形状。

## Open questions

- 无。`color-input` 色块（4px 框内的 4px）按评审结论保持现状，按眼判断可接受。
