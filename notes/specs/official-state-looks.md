---
source: v07-official-state-looks
status: done
priority: P1
target-version: 0.8.0
---

# Official 状态外观契约

来源：[提案 v07](../proposals/v07-official-state-looks.md)。方向与范围于 2026-10-09 确认，四个外观的名字
与"删除不合规名字、不留兼容层"的要求同日确认。本规格把提案写成可验证的契约。目标版本由用户决定；
删除三个公开名字是破坏性变更。编写时基线 `2dc4e220`，根版本 0.7.2。

## 1. 目标与范围

Official 新增只描述样子的外观 shortcut，使用方按自己的框架追加触发条件。只是"外观绑触发器"的
三个公共名字直接删除；组件的动效修饰符改为由外观组合，输出不变。

包含：四个外观；删除 `control-disabled`、`field-disabled`、`press-scale`；五个动效修饰符重组；
Official 内部改用私有数组，组件输出不变；守门测试；Storybook、README、Skill、升级指南。
不包含：sheet 四向滑入、高亮 / 选中外观、任何数值改变、引擎改动、消费端迁移。

## 2. 外观契约

### 2.1 首批外观与精确展开

| 名字 | 精确展开 | 用途 |
| --- | --- | --- |
| `look-dimmed` | `opacity:64` | 禁用、不可用 |
| `look-pressed` | `scale:96 scale:none@motion-reduce` | 按压 |
| `look-faded` | `opacity:0` | 淡出；进出场的起止态 |
| `look-faded-down` | `opacity:0 translate-y:2` | 向下淡出；modal、toast 的起止态 |

名字以 `look-` 开头，后接外观本身的描述，不含 hover、open、disabled、active、starting 等触发词。
注册在 `packages-presets/preset-official/src/commons/look.ts`，在 `commons/index.ts` 中排在
`control.ts` 之前。

### 2.2 外观的组成规则

- 外观只含该状态下**发生变化**的声明。过渡属性、时长、曲线留在基础上。
- 外观定义里只允许三种条件：`@motion-reduce`、`@motion-safe`、`@forced-colors`。它们是跟着外观走
  的守卫；套上外层条件后嵌在它之下（`look-pressed@active` 的 `scale:none` 落在
  `@media (prefers-reduced-motion: reduce){.X:active{…}}`）。
- 外观不含 `pointer-events`、`cursor`。这两项是触发器相关的策略：v01 第 3 条原则规定
  `aria-disabled` 不统一附带 `pointer-events:none`，所以由使用方自选。
- 外观不含颜色。颜色继续按[用色规格](data-dense-color-profile.md)由使用方写。

### 2.3 使用方写法

```
look-dimmed@data-disabled
look-faded-down@data-ending-style
look-pressed@data-pressed
look-faded@open@starting@::backdrop
```

- 一个 `外观@条件` 是一个字面 token，必须原样出现在被扫描的源码里；运行时拼接后缀的名字
  扫描器看不到（Skill `syntax.md` 已有此规则）。
- 带条件的外观比基础 shortcut 多出条件的特异性，同属性覆盖基础 shortcut 不依赖注册顺序
  （原型：`btn look-dimmed@data-disabled` 中外观的 `cursor:not-allowed` 在 `.btn{cursor:pointer}`
  之后且特异性更高）。不带条件地把外观叠在组件 shortcut 旁，同属性覆盖沿用
  [commons 规格 §3](official-commons.md) 的既有规则，本规格不另作承诺。

### 2.4 原型结论

2026-10-09 在基线上用 `createGenerator({ presets: [standard, official], shortcuts: looks })` 实测，
比较现名与组合版的最小化 CSS（选择器名归一后）：

| 现名 | 组合版 | 结果 |
| --- | --- | --- |
| `control-disabled` | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` | 相同 |
| `control-base` | 内嵌上述组合版 | 相同 |
| `press-scale` | 过渡三项 + `transition:none@motion-reduce` + `look-pressed@active` | 相同 |
| `press-scale` | 过渡三项放进外观 | **不同**：过渡落到 `:active` 下，松开时不再有动画，故有 §2.2 第一条 |
| `modal--motion` | `look-faded-down` + `look-faded-down@open@starting` + 其余不变 | 相同 |
| `modal--backdrop-motion` | `look-faded@::backdrop look-faded@open@starting@::backdrop` + 其余不变 | 相同 |

结论：shortcut 定义内可以嵌套 `shortcut@条件`，含叠加条件与伪元素；不需要引擎改动。
原型里组合版是注册过的 shortcut；本规格 §3.1 改为把 token 直接写进组件体，等价由 §4 的夹具判定。

## 3. 删除与重组

### 3.1 删除三个公开名字

| 删除 | 原因 | 使用方替代写法 |
| --- | --- | --- |
| `control-disabled` | 整个内容就是外观绑原生触发器 | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` |
| `field-disabled` | 同上 | `look-dimmed@disabled cursor:not-allowed@disabled look-dimmed@aria-disabled cursor:not-allowed@aria-disabled` |
| `press-scale` | 同上，外加过渡 | `transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active` |

不保留别名，不保留"已弃用"注册；删除后这三个名字不再出现在 `shortcuts` 里，生成不出 CSS。

Official 内部原来引用它们的 14 个组件改为展开**私有、不注册、不导出**的 TS 数组
（`control.ts` 内的 `nativeControlDisabled`、`nativeFieldDisabled`、`nativePressScale`，
内容即上表替代写法），沿用 [commons 规格 §2](official-commons.md) 允许的私有叶子数组做法：

| 原引用 | 组件 |
| --- | --- |
| `control-disabled` | `control-base`、`listbox-option`、`pagination-link`、`menu` 的项、`dock` 的项、`tab` |
| `field-disabled` | `checkable-base`、`field-base`、`select`、`calendar-day`、`color-input`、`range`、`file-input` |
| `press-scale` | `pagination-link`、`navbar-brand` |

这 14 个组件的输出 CSS 必须与基线相同（§6 S02）。

### 3.2 动效修饰符重组，名字保留

这五个名字不是"外观绑触发器"的公共件，而是组件对自己原生状态的完整进出场编排，过渡必须留在
基础上（§2.4 第四行）。它们保留名字，改为由外观组合，输出不变。"其余不变"指其他 token 原样保留。

| 现名 | 改为 |
| --- | --- |
| `modal--motion` | 开头 `opacity:0 translate-y:2` 改为 `look-faded-down`；`opacity:0@open@starting translate-y:2@open@starting` 改为 `look-faded-down@open@starting` |
| `modal--backdrop-motion` | `opacity:0@::backdrop` 改为 `look-faded@::backdrop`；`opacity:0@open@starting@::backdrop` 改为 `look-faded@open@starting@::backdrop` |
| `sheet-motion` | `opacity:0` 改为 `look-faded`；`opacity:0@open@starting` 改为 `look-faded@open@starting` |
| `toast-motion` | `opacity:0 translate-y:2` 改为 `look-faded-down`；两条 `@data-[state=open]@starting` 改为 `look-faded-down@data-[state=open]@starting` |
| `tooltip-content--motion` | `opacity:0` 改为 `look-faded` |

不改：`sheet--*` 八个方向变体、`collapse` 的 `grid-rows`、`toast` 与 `tooltip` 的 `vis` 与
`pointer-events`、所有 `@sm`、`@focus-visible`、`@forced-colors`。

## 4. 守门

- **外观纪律测试**（新增 `scripts/official-look-discipline.test.mjs`，与
  `official-color-discipline.test.mjs` 同类）：遍历 `shortcuts` 中名字以 `look-` 开头的条目，
  每个 token 要么不含 `@`，要么其全部条件属于 `motion-reduce`、`motion-safe`、`forced-colors`；
  token 不以 `pointer-events:`、`cursor:`、`bg-color:`、`text-color:`、`border-color:` 开头。
  另断言 `control-disabled`、`field-disabled`、`press-scale` 不在 `shortcuts` 中。
- **等价快照测试**（新增 `packages-presets/preset-official/tests/state-looks.test.ts`）：
  对 §3.1 的 14 个组件与 §3.2 的 5 个修饰符，用基线 `2dc4e220` 生成的最小化 CSS 作为提交的夹具
  `tests/fixtures/state-looks-baseline.json`，改动后逐名比较相同；另断言四个外观单独生成的 CSS
  与 §2.1 一致，`look-pressed@active`、`look-dimmed@data-disabled`、`look-faded@open@starting@::backdrop`
  的选择器与媒体查询嵌套正确。夹具只在基线上生成一次，之后不得为通过而改。
- **既有 guardrails 改写**（`tests/guardrails.test.ts`）：
  "aria-disabled 不造成仅指针禁用"改为断言 `control-base` 的体含 `pointer-events:none@disabled`
  与 `opacity:64@aria-disabled` 且不含 `pointer-events:none@aria-disabled`；
  "组合 control-disabled 后不写原生禁用光标"改为：体内含 `pointer-events:none@disabled` 的 shortcut
  不得同时含 `cursor:*@disabled`。两条规则的意图不变。
- 既有门禁不变：`bun run verify`；`check:browser` 与 `check:official-browser` 的 Official 矩阵
  在改动后必须不改任何期望值地通过。

## 5. 文档、Storybook 与 Skill

- `packages-presets/preset-official/README.md` 的 commons 清单：`control` 行去掉三个名字，新增 `look` 行。
- Storybook `stories/official/commons/control.stories.tsx`：三行旧样本改为四行外观样本，
  caption 给出外观本身与一个框架触发写法；`btn.stories.tsx` 的 `press-scale` 场景改为
  §3.1 的替代写法并把场景键改为 `look-pressed`，同步 `.storybook/acceptance.json` 的 12 条场景名、
  `scripts/check-storybook-sections.mjs` 的场景列表、`stories/official/officialLearning.test.tsx`
  的场景键断言；重新生成 `rules.generated/*.json` 与 `coverage.generated.json`。
- `skills/teacss/references/presets.md` Official 节：一段说明四个外观、`外观@条件` 写法、只含守卫、
  过渡留在基础上；`syntax.md` 的 Shared scoped fragments 一节链接到它。预算：primary references
  < 150,000 字节，单文件 < 18,000（`standard.md` 现为 17,650，不往里加）。
- `notes/guides/upgrading-to-0-7.md`：新增版本节，列 §3.1 三行替代写法，说明 `control-base`、
  `field-base`、`checkable-base` 等组件的禁用行为不变。
- v0 契约 `notes/proposals/v00-teacss.md` 按惯例只在发布记录时更新。

## 6. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| S01 | 四个外观单独生成 | CSS 与 §2.1 一致；`look-pressed` 的 `scale:none` 在 reduced-motion 媒体查询内 |
| S02 | §3.1 的 14 个组件与 §3.2 的 5 个修饰符 | 最小化 CSS 与基线夹具逐字节相同 |
| S03 | `look-dimmed@data-disabled`、`look-pressed@data-pressed`、`look-faded-down@data-ending-style` | 选择器为 `.name\@cond[attr]`；守卫嵌在其下 |
| S04 | `look-faded@open@starting@::backdrop` | 单一伪元素链，与 `modal--backdrop-motion` 对应片段相同 |
| S05 | 外观纪律测试 | 任一外观加入 `@hover` 或 `cursor:` 即失败；三个删除名不在注册表 |
| S06 | 浏览器矩阵 | `check:browser`、`check:official-browser` 三引擎通过，期望值零改动 |
| S07 | 文档 | README 清单、Skill 预算、升级指南替代表、Storybook 场景登记全部通过 |
| S08 | 门禁 | `bun run verify` 退出码 0（从日志确认，不经管道） |

## 7. 完成状态与开放事项

- 2026-10-09：已实现，未发布，版本待定。四个外观在 `commons/look.ts`；三个名字删除，14 个组件改展开
  `control.ts` 内的私有数组 `nativeControlDisabled`、`nativeFieldDisabled`、`nativePressScale`。
  等价夹具改为覆盖全部 421 个 Official shortcut（`tests/fixtures/shortcut-baseline.json`，基线 `37e8634d`），
  比规格要求的 19 个更严：其余 418 个存活名字逐字节相同。Storybook 新增 `official/commons/look` 页，
  btn 的 `press-scale` 场景改为 `look-pressed`。`bun run verify` 通过（12,135 测试）；`check:browser`
  三引擎通过，期望值零改动（Official 61 路由 12,357 断言；Chromium 153.0.8010.12、Firefox 155.0、WebKit 26.6）。
- 开放：第二批（sheet 滑入、高亮 / 选中）；是否为按压过渡增加 `transition-scale` 公共件
  （现 transition 家族用 `ease`，按压用 `ease-out`，加入会打破家族一致性，首批不加，看消费端是否重复）；
  "不可交互"外观（`vis:hidden pointer-events:none`）是否值得单列。
