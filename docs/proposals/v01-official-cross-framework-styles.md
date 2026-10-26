---
status: accepted
priority: P1
target-version: 0.6.3
---

# 0.6.3 Official：Astro 与 React 共用的组件样式

审查与批准日期：2026-09-30。目标版本：0.6.3。首批 TeaCSS 能力已实现并通过验收。
验收见[实施记录](../knowledge/v0.6.3-implementation.md)。尚未发布 npm，消费仓库迁移另行安排。

落地规格：[阴影焦点环](../specs/v01.1-shadow-focus.md)、
[独立浮层内容](../specs/v01.2-overlay-content.md)、
[集成、任务与验收](../specs/v01.3-cross-framework-integration.md)。

## 1. 问题与结论

Astrosim 已经使用大量 Official 类，但它的共享 CSS 入口仍有 **50 个本地 shortcut**。
这些定义混合了公共结构、Teasim 配色、状态选择器和组件布局。直接复制到 React，
会让两边分别维护相同的视觉规则；全部移入 Official，又会让通用结构绑定 Teasim
的视觉选择和某一种浏览器运行时。

跨框架 CSS 通过 Official shortcuts 与 Standard 原子规则复用：

1. **Official 共享结构、可组合的视觉几何和明确的部件关系。** 先接入现有能力，
   再补阴影焦点环、独立浮层内容等缺口；按需要扩展现有组件家族。
2. **Astro、React 各自维护 recipe。** 两端独立组合公共类，并分别定义角色配色、
   variants、DOM、状态适配、事件、表单、定位及无障碍交互。

本方案不提供共用 recipe、同源配方层或共享 recipe 包，也不要求两端使用相同的
variant API。公共 CSS 的复用单位是具有明确契约的 shortcut 或组件部件。

```mermaid
flowchart TD
  S[Standard 原子规则与尺度] --> O[Official commons 与组件部件]
  O --> A[Astro：独立 recipe、DOM 与运行时]
  O --> R[React：独立 recipe、DOM 与运行时]
  S --> A
  S --> R
```

采用同一 CSS 部件，不要求两端拥有相同组件树。例如 Astro Progress 的 root
就是轨道，React Progress 的轨道是 Root 内的 Track；`progress` 应落在实际轨道上。

依据：[现有 commons 准入和边界](../specs/official-commons.md)、
[当前 Official 契约](v00-teacss.md#official-and-icons)、
[Classes 覆盖原则](https://github.com/teacss/teacss-rs/blob/master/packages/classes/docs/coverage-principles.md)、
[根级颜色和间距](../knowledge/role-schemes-and-density.md)。

## 2. 审查范围与证据

| 项目 | 本次基线 | 范围 |
| --- | --- | --- |
| TeaCSS | `cc869bb0`，工作区 0.6.2 | Official commons/components、Classes、既有提案和 specs |
| Astrosim | `1f947a096de1df724df389a72825419272e21837` | 79 个 Astra family recipe、32 个 Aster family recipe，以及 Astra CSS 入口和相关 DOM |
| Reactsim | `c2aba4a05d3fa3d8c57b02f693d48212714e3aa4` | 已有 54 个 elements 的目录与文档；重点抽查 Button、Card、Progress、Popover、Accordion 和背景块 |

Astrosim 的 80 个组件 family 中有 79 个具体 recipe 文件；不把 recipe barrel 算作组件。
两个消费项目均存在与本审查无关的本地改动；本轮只读，证据链接固定到上述提交。
统计为源码文件或槽位数量，不是使用次数、产物节省量或全部渲染等价性证明。

Reactsim 已有可供对照的实现，但目前仍依赖 TeaCSS 0.5.1、旧 recipe 字段和旧配色。
接入共享样式前需要独立升级；本轮不执行这项迁移。

### 已有能力尚未充分接入

| 证据 | 建议 | 限制 |
| --- | --- | --- |
| Astra 的 `popup/card/block/modal-surface` 分别直接用于 6/4/4/1 个 family；四份结构与 Official 对应 | 本地配色 wrapper 改用 `surface-popup/card/panel/overlay` | 保留三条角色配色；统计不含间接引用和 Aster |
| 111 个 Astra/Aster recipe 中，21 个文件仍出现完整的 `min-inline-size:0 max-inline-size:100%` | 使用 `content-inline-bounds` | 先检查条件、重要性和其他覆盖 |
| Aster 的 `min-inline-size:0 overflow-wrap:anywhere` 出现在 34 个槽位、26 个 family | 使用 `content-wrap` | 不额外加入 `white-space:normal` |
| Aster 有 8 个槽位、6 个 family 使用 `pos:absolute i:0` | 使用 `fill-absolute` | 保留 containing block、裁切和 z-index 选择 |
| Aster 有 6 个槽位、2 个 family 使用 `d:grid place-items:center` | 使用 `center-grid` | 不把它当作单列或叠放布局 |
| 7 个 Astra family 重复自适应高度和换行组合 | 先重组 `outline-control`，使用已有 `btn` 的内容高度能力 | 其中 Pagination 仍有独立尺寸契约，不能直接统一 |

在上述 111 个 recipe 内，`content-inline-bounds` 和四个 `surface-*` 的直接引用均为零。
这不表示 Official 未被使用：它们可能通过 `card` 等既有组件间接展开。
例如 `hero-actions` 已被 Aster 的 7 个 family 使用，应继续保留这类成功的共享。

表面替换的方向示例，仅涉及现有 API：

```css
@shortcut popup-surface "surface-popup border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
```

本地 wrapper 仍归 Teasim。具体重复见 [Astra CSS 入口][astra-css]、
[Dialog recipe][astra-dialog]、[Integration recipe][aster-integration]。
替换为 shortcut 会改变声明所在的规则和层级，仍需比较实际输出与调用方覆盖。

## 3. 值得新增或扩展的公共能力

以下职责按优先级推进；0.6.3 首批公共名称、完整展开和默认值由上述 specs 固定。
Table/Sheet 是后续候选，不是本版新增 API 或发布门槛。

| 优先级 | 方向 | 建议归属 | 证据与边界 |
| --- | --- | --- | --- |
| P1 | 阴影焦点环 | commons/accessibility，新增显式选择的模式 | 普通/flat/within 在 Astra 经本地别名传递覆盖 38/13/3 个 family；三组有重叠，不相加。抽触发、线宽、间隙和强制配色回退；角色色仍由消费者指定 |
| P1 | 不绑定打开机制的浮层内容 | 扩展现有 overlay / popover 分层 | Astro Popover 和 React Popover 的正文可选择共用布局；HoverCard/Combobox 的默认布局不同，作为不可机械替换的反例；保留现有原生 Popover 行为 |
| 先验证 | 区块导语结构 | 各生态本地 recipe 组合既有 commons；保留未来公共化候选 | Integration、Services、Team 三个 header 的 token 集合一致，但属于同一套页面设计，暂不据此注册 Official 家族 |
| P2 | Sheet 的物理四边 | 扩展 existing sheet 的方向能力 | Astra Sheet/Drawer 共用四种物理边缘；不能用逻辑 inline-start/end 偷换 top/right/bottom/left |
| P2 | 双向固定的表格单元格 | 扩展 existing table 的部件能力 | Comparison/Pricing02 共用 sticky corner/column/row 三层结构；列宽、背景、单元格内容和 padding 留给组件 |

### 阴影焦点环：独立选择，保留原生默认

现有 `focus-ring` 使用原生 outline，Teasim 使用 shadow ring，两者绘制方式不同。
新增模式应组合现有 Standard shadow/outline 规则；保留原生 `focus-ring` 的默认行为。
必须覆盖 forced-colors 下的可见轮廓，不能只删除 outline。阴影色、间隙背景色
继续由 `shadow-outline-color:*` 等原子规则设置，不引入新颜色 token。

先验证 focus-visible 和 flat；focus-within 记录为另一种触发策略，不能与键盘焦点
混为一谈。已有 `focus-proxy` 只读取直属原生输入，也不能直接代替任意后代的
focus-within。Inset 优先组合已有轮廓能力，不为名称对称复制整个家族。

### 浮层：表面、内容、定位和生命周期各有职责

`surface-popup` 已覆盖圆角、边框和阴影；`overlay-bounds` 已覆盖视口约束。
值得补充的是可由两端独立消费的内容布局，不再在该公共部分写 `display:none`、
`:popover-open`、`position:fixed`、portal z-index 或框架的动画状态。

现有 `popover-content` 继续组装原生容器行为。React 中，表面与外框对应 Popup，
内容布局对应 Viewport 或其内部内容容器，Positioner 负责定位；尺寸测量、滚动和
内容切换状态继续由适配层拥有。当前 Viewport 的 padding 参与 popup 宽度扣减，
不能重复加到外层。先用两端实际消费者证明新组合有独立价值，避免新增与
`stack-column`、`surface-popup` 仅仅同义的名字。

Dropdown 已有 popover/floating 两种模式，应先分别接入。Accordion/Collapsible
先复用已有 marker、chevron 和可独立使用的部件，再检查剩余缺口；目前的
`collapse` 已支持 `data-open`，但 `collapse-motion` 的测高能力依赖原生 details。
React 的测高变量及进入/离开状态继续由自己的运行时适配。

证据：[Official Popover](../../packages-presets/preset-official/src/components/popover.ts)、
[React Popover DOM][react-popover]、[React Accordion 动画][react-accordion]。

### 区块导语：本地组合既有 commons，按职责评估新增

三个一致的 header 共同提供纵向排列、居中、gap 4、48rem 内容上限和同一组响应式
padding。它们与现有 `site-intro` 的最小高度、gap 5、整块居中不同，不能直接替换。
Testimonials 的下内边距、Pricing02 的宽度和留白也不同；应作为覆盖用例，而非
声称五个区块完全相同。

各生态在自己的 recipe 中复用已有 `stack-column`、`content-*` 等组合。未来出现
独立消费者、且现有组合无法清楚表达公共职责时，再评估 Official 组件；不能仅凭三个设计相同的
header 就扩大公共家族。保留 `stack-*`、`content-*` 的轻量契约，避免按 gap、对齐、
断点穷举名称。迁移物理边距到逻辑属性应列为方向行为变化；普通距离沿用 `--spacing`
链，48rem 内容上限与 rem 断点不会在去重时自动改为缩放值。

### Table 与 Sheet：扩展现有家族

表格的公共价值是明确的固定边和叠放关系，不是新的 Pricing/Comparison 页面类。
当前 `table--pin-rows` 固定 thead/tfoot，而两个消费者固定的是单元格；二者不等价。
需先确认滚动容器、corner 交叠、RTL、嵌套表格和背景填充，再确定部件 API。
只有既有部件和原子规则不能清楚承载该契约时，才新增公共部件名。

Sheet 的物理方向是固定屏幕几何，RTL 下 right 仍为右边。保留当前逻辑方向，
为物理方向单独评估定位、边框、运动和 safe-area；两组应由 recipe 单选。
不把 Astro 原生 dialog 的运动协议直接移到 React 的自定义弹层。

证据：[Comparison][aster-comparison]、[Pricing02][aster-pricing]、[Sheet][astra-sheet]。

## 4. 各生态独立组合公共 CSS

Astro 和 React 在各自项目内维护 recipe，按自己的 props、slots 和状态选择
Official 类。两端不互相导入 recipe，不提供中间配方层，也不以 recipe 是否相同
衡量复用。颜色继续使用 Standard 的角色和尺度，由各端本地样式选择具体值。

优先验证以下公共 CSS 的消费方式：

- **Card、Button：** 两端已使用相同 Official 结构；各自的 recipe 直接消费相同
  结构类，并独立添加配色、视觉变体和状态适配。
- **Integration/Services：** 11 个同名槽位的字符串完全相同，另有一个异名槽位也相同。
  逐项用既有 commons 减少重复；剩余组合由各自组件维护。卡片内部横排/纵排、
  内容字段和 actions 继续分开，不据此生成一份跨框架 recipe。
- **编辑式标题：** Integration/Services/Team/Pricing03 的四份标题相同，但包含 classic、
  特定 clamp、字重和角色色；这些选择由各端本地 recipe 维护。`heading-Nx` 与之不等价。
- **本地外观片段：** `outline-face`、`danger-solid`、`field-shell` 和表面颜色 wrapper
  组合 Official 的结构能力与本地差异；角色配色继续留在消费端。

新增 Official shortcut 应有可以独立描述和验证的 CSS 职责。若重复内容仍是特定
组件的业务组合，就留在各端；不提供共用 recipe 也不意味着全部本地样式都要移入 Official。

背景纹理、插画、品牌水印、编号 Hero/Footer/Shell 的整页布局继续由区块所有者维护。
例如 React BackgroundPattern 有独立 artwork 层，Astro 直接在 root 绘制；同名不等于
相同 DOM 或 CSS。可复用几何片段，不能据此搬入整套视觉设计。

## 5. 跨框架必须约定的边界

1. **公共部件类要落在真实 DOM 上。** shortcut 嵌套只展开 CSS，不会补上 DOM class。
   例如 `menu-indicator` 读取直属 `.menu-action[aria-checked=true]`；只有
   `themed-menu-action` 名称时，这个 owner 选择器不成立。让样式配方显式保留公共
   part class，再叠加 skin；Teasim 的 `data-slot` 继续用于组件身份，不反向绑定 Official。
2. **按实际状态适配。** 原生 open/checked/disabled、真实 ARIA 和框架 data 状态各按
   自己的语义工作。不得为复用样式而伪造 ARIA，也不生成所有状态写法的笛卡尔积。
   `aria-disabled` 不统一附带 pointer-events:none：Autocomplete 保持输入焦点、
   ContextMenu 的禁用项键盘定位均有现行行为；交互阻止仍由组件负责。
3. **局部拥有状态，公共根拥有配色。** 直属部件只能读取自己的 owner；嵌套和 portal
   单独验证。颜色只从 html 的七角色与 scheme 继承，不恢复局部 theme 或 scope 配色。
4. **保留合并边界。** `cn` 不展开不同裸 shortcut，也不保证最后一个家族成员胜出。
   surface、方向和排版模式使用互斥 variant；单项覆盖使用原子规则，原始片段最终合并一次。
5. **保证可扫描与按需生成。** 各端 recipe 保留完整 class token、来源入口和必要的
   扫描标记，分别验证自己的构建输入。无需跨框架共享 recipe 实例或运行时模块。

## 6. 实施顺序与验收方向

| 阶段 | 交付物 | 判断是否值得继续 |
| --- | --- | --- |
| A：复用基线 | 现有能力替换清单；Card、Button、Popup 的 CSS/DOM 样本，分别标记浮层表面、内容、定位 owner | 结构与行为差异可解释，已有 Official 的覆盖确实增加 |
| B：Official 增量 | 按两份功能 spec 实现阴影焦点环、浮层内容；Table/Sheet 留待后续规格 | 每项有至少两个实际用法、明确边界与反例，默认行为回归通过 |
| C：双端样板 | 当前仓库的两种独立 DOM 使用相同 Card/Button 公共类，分别适配状态；消费升级另行安排 | 两种 DOM 都通过；不互相导入配方、不统一 variant API |
| D：分批迁移 | 扩至 field/menu/listbox、再到页面区块 | 以每个 family 的覆盖和维护收益决定继续抽取 |

验收同时记录维护和产物两个维度：

- 同一公共结构行为是否只在 Official 维护一份；本地 wrapper 剩余哪些配色/结构差异；
  两端实际消费哪些部件。分别维护本地 recipe 属于预期边界，不算遗漏的去重工作。
- 对固定组件集合比较生成规则数、原始/minified/gzip 字节和 preflight 依赖；类字符串变短
  不代表 CSS 变小。扫描各端组件库可能收集全部 variants，必须分别报告真实入口。
- 对等价提取比较展开后的 CSS，并检查条件、important、native layers 与调用方覆盖。
  新布局/方向/默认值明确列出行为变化，不把它们计入“无变化去重”。
- 浏览器检查窄屏、长文本、RTL、需要支持的 writing-mode、根字体放大、spacing 缩放、
  focus、forced-colors、reduced-motion、隐藏和嵌套；弹层额外验证定位、焦点及关闭生命周期。

本轮已完成三份 specs 对应的 TeaCSS 源码、真实 DOM 样板、回归、性能测量和
文档/Skills 更新。未使用新类时旧产物保持一致；新类按需生成。
Astrosim/Reactsim 的迁移、创建新包、发布 npm/GitHub Packages 均不在本轮执行范围。

## 7. 已接受的范围与后续决定

- 通过 Official shortcuts 共用 CSS；Astro、React 各自维护 recipe、配色和 variants。
  本方案不提供共用 recipe，也不将其列为后续交付。
- 0.6.3 首批新增阴影焦点与浮层内容；Table/Sheet 后续独立推进，导语由各端组合既有 commons。
- 当前仓库以两种实际 DOM 形状验证公共契约；消费仓库的真实迁移单独安排。
  Reactsim 升级在消费侧任务中确定，不阻塞 TeaCSS 的源码实施，
  也不据此宣称两个生态已经迁移完成。

[astra-css]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/astra/src/index.css#L7
[astra-dialog]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/astra/src/dialog/index.recipe.ts#L7
[astra-sheet]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/astra/src/sheet/index.recipe.ts#L17
[aster-integration]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/aster/src/integration-01/index.recipe.ts#L6
[aster-comparison]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/aster/src/comparison-01/index.recipe.ts#L25
[aster-pricing]: https://github.com/teasim/astrosim/blob/1f947a096de1df724df389a72825419272e21837/packages/aster/src/pricing-02/index.recipe.ts#L36
[react-popover]: https://github.com/teasim/reactsim/blob/c2aba4a05d3fa3d8c57b02f693d48212714e3aa4/packages/elements/src/popover/Popover.tsx#L37
[react-accordion]: https://github.com/teasim/reactsim/blob/c2aba4a05d3fa3d8c57b02f693d48212714e3aa4/packages/elements/src/accordion/Accordion.recipe.tsx#L16
