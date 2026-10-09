---
source: v07-official-state-looks
status: draft
priority: P1
target-version: 待定
---

# Official 状态外观契约

来源：[提案 v07](../proposals/v07-official-state-looks.md)，方向与范围于 2026-10-09 确认。
本规格把提案写成可验证的契约。目标版本由用户决定，对外是纯新增加等价重构。
`draft` 表示 §2.1 的名字与首批范围待用户确认，其余契约已由原型验证。
编写时基线 `2dc4e220`，根版本 0.7.2。

## 1. 目标与范围

Official 新增只描述样子的外观 shortcut，使用方按自己的框架追加触发条件；现有带原生触发器的
名字改为由外观组合而成，输出 CSS 不变。

包含：四个外观、八个重组、两项守门测试、Storybook 样本、Skill 与升级指南。
不包含：sheet 四向滑入、高亮 / 选中外观、任何数值改变、任何改名或删除、引擎改动、消费端迁移。

## 2. 外观契约

### 2.1 首批外观与精确展开

| 名字 | 精确展开 | 用途 |
| --- | --- | --- |
| `look-dimmed` | `opacity:64` | 禁用、不可用 |
| `look-pressed` | `scale:96 scale:none@motion-reduce` | 按压 |
| `look-faded` | `opacity:0` | 淡出；进出场的起止态 |
| `look-faded-down` | `opacity:0 translate-y:2` | 向下淡出；modal、toast 的起止态 |

名字以 `look-` 开头，后接外观本身的描述，不含 hover、open、disabled、active、starting 等触发词。
注册在 `packages-presets/preset-official/src/commons/`，新文件 `look.ts`，排在 `control.ts` 之前，
因为 `control.ts` 要引用它们。

### 2.2 外观的组成规则

- 外观只含该状态下**发生变化**的声明。过渡属性、时长、曲线留在基础 shortcut 上。
- 外观定义里只允许三种条件：`@motion-reduce`、`@motion-safe`、`@forced-colors`。它们是跟着
  外观走的守卫；套上外层条件后嵌在它之下（`look-pressed@active` 的 `scale:none` 落在
  `@media (prefers-reduced-motion: reduce){.X:active{…}}`）。
- 外观不含 `pointer-events`、`cursor`。这两项是触发器相关的策略：v01 第 3 条原则规定
  `aria-disabled` 不统一附带 `pointer-events:none`，所以它们留在组合它们的名字里，由使用方自选。
- 外观不含颜色。颜色继续由使用方按[用色规格](data-dense-color-profile.md)写。

### 2.3 使用方写法

```
look-dimmed@data-disabled
look-faded-down@data-ending-style
look-pressed@data-pressed
look-faded@open@starting@::backdrop
```

- 一个 `外观@条件` 是一个字面 token，必须原样出现在被扫描的源码里；运行时拼接后缀的名字
  扫描器看不到（Skill `syntax.md` 已有此规则）。
- 带条件的外观比基础 shortcut 多出条件的特异性，因此同属性覆盖基础 shortcut 不依赖注册顺序
  （原型：`btn look-dimmed@data-disabled` 中外观的 `cursor:not-allowed` 在 `.btn{cursor:pointer}`
  之后且特异性更高）。不带条件地把外观叠在组件 shortcut 旁，同属性的覆盖沿用
  [commons 规格 §3](official-commons.md) 的既有规则，本规格不另作承诺。

### 2.4 原型结论

2026-10-09 在基线上用 `createGenerator({ presets: [standard, official], shortcuts: looks })` 实测，
比较现名与组合版的最小化 CSS（选择器名归一后）：

| 现名 | 组合版 | 结果 |
| --- | --- | --- |
| `control-disabled` | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` | 相同 |
| `control-base` | 内嵌上述组合版 | 相同 |
| `press-scale` | 过渡三项 + `transition:none@motion-reduce` + `look-pressed@active` | 相同 |
| `press-scale` | 过渡三项放进外观 | **不同**：过渡落到 `:active` 下，故有 §2.2 第一条 |
| `modal--motion` | `look-faded-down` + `look-faded-down@open@starting` + 其余不变 | 相同 |
| `modal--backdrop-motion` | `look-faded@::backdrop look-faded@open@starting@::backdrop` + 其余不变 | 相同 |

结论：shortcut 定义内可以嵌套 `shortcut@条件`，含叠加条件与伪元素；不需要引擎改动。

## 3. Official 重组

每一行的输出 CSS 必须与基线相同（§6 S02）。"其余不变"指该 shortcut 的其他 token 原样保留。

| 现名 | 改为 |
| --- | --- |
| `control-disabled` | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` |
| `field-disabled` | `look-dimmed@disabled cursor:not-allowed@disabled look-dimmed@aria-disabled cursor:not-allowed@aria-disabled` |
| `press-scale` | `transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active` |
| `modal--motion` | 开头 `opacity:0 translate-y:2` 改为 `look-faded-down`；`opacity:0@open@starting translate-y:2@open@starting` 改为 `look-faded-down@open@starting`；其余不变 |
| `modal--backdrop-motion` | `opacity:0@::backdrop` 改为 `look-faded@::backdrop`；`opacity:0@open@starting@::backdrop` 改为 `look-faded@open@starting@::backdrop`；其余不变 |
| `sheet-motion` | `opacity:0` 改为 `look-faded`；`opacity:0@open@starting` 改为 `look-faded@open@starting`；其余不变 |
| `toast-motion` | `opacity:0 translate-y:2` 改为 `look-faded-down`；两条 `@data-[state=open]@starting` 改为 `look-faded-down@data-[state=open]@starting`；其余不变 |
| `tooltip-content--motion` | `opacity:0` 改为 `look-faded`；其余不变 |

不改：`sheet--*` 八个方向变体（含 `translate ±100%` 与 RTL），`collapse` 的 `grid-rows`，
`toast` 与 `tooltip` 的 `vis` 与 `pointer-events`，所有 `@sm`、`@focus-visible`、`@forced-colors`。

## 4. 守门

- **外观纪律测试**（新增 `scripts/official-look-discipline.test.mjs`，与
  `official-color-discipline.test.mjs` 同类）：遍历 `shortcuts` 中名字以 `look-` 开头的条目，
  每个 token 要么不含 `@`，要么其全部条件属于 `motion-reduce`、`motion-safe`、`forced-colors`；
  token 不以 `pointer-events:`、`cursor:`、`bg-color:`、`text-color:`、`border-color:` 开头。
- **等价快照测试**（新增 `packages-presets/preset-official/tests/state-looks.test.ts`）：
  对 §3 的八个名字，用基线 `2dc4e220` 生成的最小化 CSS 作为提交的夹具，重组后逐名比较相同；
  另断言四个外观单独生成的 CSS 与 §2.1 展开一致，以及 `look-pressed@active`、
  `look-dimmed@data-disabled`、`look-faded@open@starting@::backdrop` 三个组合的选择器与
  媒体查询嵌套正确。
- 既有门禁不变：`bun run verify`；`check:browser` 与 `check:official-browser` 的 Official 矩阵
  （含禁用、焦点、动效检查）在重组后必须不改任何期望值地通过。

## 5. 文档与 Skill

- `skills/teacss/references/presets.md` Official 节：一段说明四个外观、`外观@条件` 写法、
  只含守卫条件、过渡留在基础上；`syntax.md` 的 Shared scoped fragments 一节链接到它。
  预算：primary references 总量 < 150,000 字节，单文件 < 18,000（`standard.md` 现为 17,650，
  不往里加）。
- `docs/guides/upgrading-to-0-7.md`：新增版本节，记录新增外观与"现有名字输出不变"。
- Storybook `stories/official/commons/control.stories.tsx`：为四个外观各加一行样本，
  caption 说明外观本身与一个框架触发写法；按 `scripts/audit-story-learning.mjs` 的
  要求登记，`check-demo-classes` 通过。
- v0 契约 `docs/proposals/v00-teacss.md` 按惯例只在发布记录时更新。

## 6. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| S01 | 四个外观单独生成 | CSS 与 §2.1 展开一致；`look-pressed` 的 `scale:none` 在 reduced-motion 媒体查询内 |
| S02 | §3 八个名字 | 最小化 CSS 与基线夹具逐字节相同 |
| S03 | `look-dimmed@data-disabled`、`look-pressed@data-pressed`、`look-faded-down@data-ending-style` | 选择器为 `.name\@cond[attr]`；守卫嵌在其下 |
| S04 | `look-faded@open@starting@::backdrop` | 单一伪元素链，与 `modal--backdrop-motion` 对应片段相同 |
| S05 | 外观纪律测试 | 任一外观加入 `@hover` 或 `cursor:` 即失败 |
| S06 | 浏览器矩阵 | `check:browser`、`check:official-browser` 三引擎通过，期望值零改动 |
| S07 | 文档 | Skill 预算内；升级指南有版本节；Storybook 样本登记通过 |
| S08 | 门禁 | `bun run verify` 退出码 0（从日志确认，不经管道） |

## 7. 完成状态与开放事项

- 2026-10-09：规格草稿。待用户确认 §2.1 的四个名字与首批范围后转 `accepted`。
- 开放：第二批（sheet 滑入、高亮 / 选中）；"不可交互"外观（`vis:hidden pointer-events:none`）
  是否值得单列。
