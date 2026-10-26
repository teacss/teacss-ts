---
status: accepted
priority: P1
---

# Storybook 页内学习体验：保持现有侧边栏颗粒度

## Status

- As of: 2026-10-08，TeaCSS 0.6.8 / Storybook 10.6.1。
- Works now: 四个导航根、现有 story 链接、示例和完整参考已运行；用户已确认整个项目保持现有侧边栏结构，`padding` 等现有叶子是最小导航颗粒度。
- Works now: 五份规格均已实施；541 个现有叶子、752 个场景完成开发与静态三引擎验收，页内 Args / Controls / Code、真实 CSS、参考详情与专用栏目体验可用。
- Known limits: 原生 CSS 能力按浏览器支持提示；图标首开新增真实 CSS 分片与详情的加载成本，性能样本与支持差异见[实施记录](../knowledge/storybook-learning-implementation.md)。

本提案承接已实施的 [Storybook 文档网站规格](../specs/storybook-documentation-site.md)。
用户于 2026-10-08 确认方向、拆分规格并批准实施；`done` 记录整组实际交付。

## Implementation specs

| 顺序 | 规格 | 可验收交付 |
| --- | --- | --- |
| 1 | [v03.1 学习基础](../specs/v03.1-storybook-learning-foundation.md) | padding 上跑通共享状态、Controls、Code、重置、分享与真实 CSS |
| 2 | [v03.2 Standard 页面](../specs/v03.2-standard-learning-page.md) | padding / margin 正式布局、完整参考、token 详情与应用映射 |
| 3A | [v03.3 上下文示例](../specs/v03.3-standard-contextual-demos.md) | 四个复杂样板与其余 Standard 分类推广 |
| 3B | [v03.4 其他栏目](../specs/v03.4-storybook-section-experiences.md) | Concepts、Official、Icons 各自样板及全量适配 |
| 4 | [v03.5 集成验收](../specs/v03.5-storybook-integration-acceptance.md) | 全叶子覆盖、导航对照、浏览器证据与交付门槛 |

3A 与 3B 在共享基础集成后可并行；v03.5 的基线和检查规则从第一步使用，最终门槛在全量适配后完成。
各规格细化本提案的行为、文件责任、失败处理和验收编号；状态与执行关系汇总在[规格索引](../specs/index.md)。

## Problem

用户进入一个样式页面，需要知道它解决什么问题、如何书写、作用在哪里、
改变值会发生什么，以及怎样把示例用于自己的页面。

当前 Standard 已有真实示例和完整词表，但阅读与操作之间仍有断点：

| 已观察到的问题 | 对学习的影响 | 证据 |
| --- | --- | --- |
| 插件面板被全局强制关闭，通用 Standard story 没有接入 Args | 无法通过 Storybook Controls 调整当前示例 | [manager](../../.storybook/manager.ts)、[story factory](../../stories/standard/_vocab/standardStory.ts) |
| 长介绍、元信息和 Core examples 折叠标题先于示例 | 首屏难以直接看到效果；320px 宽的 margin 页首个示例约在 1055px 处 | [页面模板](../../packages-integrations/storybooks/src/standard/DemoCanvas.tsx)、[间距示例](../../stories/standard/spacing/SpacingDemo.tsx) |
| margin 参考展开后有 571 个 token，主要通过浮层查看 CSS | 找到类名后，仍需要自行寻找上下文、理解效果和整理使用代码 | [token 展示](../../packages-integrations/storybooks/src/standard/RuleTokenGallery.tsx) |
| 部分演示缺少基线、作用对象或尺寸标注；hover 归属对照仍主要依靠文字 | 用户需要推测哪部分变化来自目标样式 | [间距示例](../../stories/standard/spacing/SpacingDemo.tsx)、[条件说明](../../stories/standard/conditions/ConditionsReference.tsx) |
| 页内目录通常只有 Core examples 与 Token reference | 长页面中的具体用法难以定位和分享 | [SiteFrame](../../packages-integrations/storybooks/src/site/SiteFrame.tsx) |

以上观察来自 2026-10-08 对 margin、flex-direction、condition、responsive、
animation-duration 的抽样和源码核对。571 与 1055px 是该次页面状态的观测值，
不是未来必须保持的数量或布局尺寸。

## Proposed direction

### 1. 一个现有导航叶子，承载一个完整学习单元

整个项目保持 Concepts、Standard、Official、Icons 四个根，以及它们现有的
分组、顺序、名称、最小叶子、story ID 和默认展开规则。
以当前 `standard/spacing` 为例：

```text
Standard
└─ spacing
   ├─ padding
   ├─ margin
   ├─ space
   └─ inset
```

`padding` 仍直接打开 `standard-spacing--padding`。用途、交互示例、场景、代码和
参考都在这一个页面内完成，不在它下面新增 Docs、Playground、场景或 token 节点。
同样，Icons 的 `lucide` 仍是集合页面，单个图标在页内选择。

Storybook 继续负责侧边栏、原生搜索、键盘导航、工具栏、story URL 与独立预览。
四个根默认展开，深层分组保留原生行为；用户手动收起后的状态不因参数或主题更新而重置。
本轮不依靠新增隐藏 stories 承载页内场景，也不生成额外 Autodocs 导航入口。

### 2. 重新审查此前建议

| 此前建议 | 本提案的决定 | 原因 |
| --- | --- | --- |
| 每个属性拆为 Docs、Playground 和若干场景 stories | 改为一个现有 story 内的学习内容与场景选择 | 保持用户已确认的导航颗粒度和链接 |
| 用 MDX / Autodocs 作为统一页面入口 | 不作为本轮页面架构；现有 CSF 页面继续承载内容 | 避免生成重复入口，也避免同时维护两套页面 |
| 打开 Controls 和 Code | 保留，按页面能力启用；页内控件与原生面板共享状态 | 使用 Storybook 能力，同时照顾阅读和独立预览 |
| 点击任意 token 即进入演示 | 调整为选中后查看详情；具备有效演示上下文时才提供“应用到示例” | 继承值、全局关键字、条件或实验性属性未必能在当前场景准确演示 |
| 默认增加导航标签筛选 | 本轮不改变侧边栏筛选规则 | 先解决内容理解问题，保持原有查找路径 |
| 应用前后对照、代码同步、尺寸与条件标注 | 保留，并按属性类型设计演示 | 这些能力直接帮助用户理解样式 |

### 3. Standard 页面的阅读与操作顺序

页面默认直接呈现可理解的示例，不要求先选择“文档”或“试验”模式。
主内容采用以下顺序：

1. **用途**：与导航一致的属性标题、一句话说明、必要的生效前提。
2. **交互示例**：合理默认场景、少量关键参数、清晰的作用对象；需要时提供应用前后对照。
3. **当前用法**：可复制的最小使用代码，以及实际生成 CSS；与当前场景和参数同步。
4. **场景说明**：说明常见用法、边界和误解；场景切换直接驱动上方示例。
5. **完整参考**：按值类型与前缀查询完整词表，保留搜索、分组和延迟渲染。

主题状态、全部前缀、值分组、W3C 参考等资料靠近相关说明或参考区，
不以大型元信息面板占据示例之前的主要空间。主要示例默认展开；完整词表默认收起。
页内目录链接到有意义的讲解章节，采用稳定章节标识，示例内部的标题不进入文档目录。

以 `padding` 为例，下面是内容关系示意，不限定最终像素布局：

```text
padding
控制内容与边框之间的内部间距。

场景：全部边 / 单边 / 逻辑方向
参数：作用边、间距值；相关场景再显示文字方向与书写模式

[基线]                  [应用后的真实元素]
                        标出内容、padding、边框与实际尺寸
当前类名：p:4

[最小使用代码]          [生成 CSS]

使用说明与边界
完整参考：搜索 → 选中 → 查看详情 / 复制 / 应用到适用场景
```

桌面允许示例、关键参数与代码就近排列；窄屏依次堆叠，优先保留示例可见面积。
只有值或场景确实互斥时使用单选、选择器或分段控件；较长解释用章节和锚点组织。
静态对照组仍然有价值，不把所有示例都变成隐藏在选择器后的单个状态。

### 4. 运用 Storybook 能力，保持一个状态来源

| 能力 | 在本方案中的用途 | 边界 |
| --- | --- | --- |
| Args / ArgTypes / Controls | 表达当前场景、有效取值和必要演示环境；提供参数重置 | 显式定义有教学意义的参数，不把所有组件 props 或内部数据自动暴露 |
| 页内关键控件 | 让用户在示例旁完成高频操作；独立预览也可用 | 与当前 story 的 Args 同步，不能各自维护相互冲突的值 |
| 原生插件面板 | 按需查看完整 Controls、Code 和适用的 Interactions | 解除强制关闭；未配置有效内容的页面不展示空面板；保留用户开关与位置选择 |
| Code panel / Source | 显示当前场景的最小消费代码 | 配置当前场景的代码来源，不能只显示包装组件或整篇页面源码；复用页内代码来源 |
| Viewport | 观察真实预览视口的响应式变化 | 增加 TeaCSS 实际断点前后预设；媒体查询依据预览视口，不是内容区宽度 |
| Measure / Outline | 辅助查看边界、尺寸与布局关系 | 保留现有工具；演示区域明确标识，说明如何测量目标元素 |
| Globals / Themes | 保留现有外观、primary 和 neutral 全局选择 | 配色选择仍落在预览文档的 html；多主题并排比较使用独立文档 |
| Play / Interactions | 对适合的点击、键盘与焦点流程提供可重放的步骤 | 按需使用；真实 CSS hover 必须用真实指针路径验证，不能以合成事件代替命中证据 |

Controls、Viewport、Measure、Outline 等能力不要求把一个页面拆成多个导航条目。
Storybook 10.6 的 Code panel 可以在 Canvas 模式使用；若采用它，拟增加与现有版本
一致的官方 Docs addon，仅启用所需代码能力，不因此生成 Docs 页面。
页内使用代码优先复用项目已有的 [CodePanel](../../packages-integrations/storybooks/src/CodePanel.tsx)；
它与 Storybook 原生 Code 面板是两个呈现位置，共享同一消费代码来源。
不为此恢复全库自动 docgen；现有关闭原因包含启动开销，显式参数足以表达教学选项。

每个页面明确一个当前活动示例，Controls 只调整它；旁边的静态对照保持稳定。
页内快速控件、Controls、当前类名、使用代码与生成 CSS 必须随同一状态更新。
切换场景时恢复该场景的有效默认参数，保留外观与色板 globals；重置恢复当前页面默认场景和参数。
可分享的状态采用 Storybook 支持的可序列化 Args，并映射到已知场景与值；
分享入口明确生成包含当前状态的链接，不承诺任意 class 字符串能原样写入 URL。
不带 Args 的旧链接仍打开默认场景；未知或失效的选项有明确恢复路径。
搜索词、章节展开与复制反馈保留为局部界面状态，不承担可分享的演示配置。

Viewport 调整整个预览 iframe，页内文档也会随之重排；不能把这描述为只缩放样本。
若样板验证需要专注示例，可在同一个 story 内暂时收起解释区域，退出后恢复阅读位置；
仍使用现有 URL 身份，不引入另一套场景路由。

当前 [vocabRender](../../stories/standard/_vocab/vocabRender.tsx) 忽略 Args，
且 [CSS 入口](../../index.css) 排除 Standard story 文件的扫描。
实施必须打通状态到真实渲染的传递，并把完整可选类名纳入实际生成路径。
仅添加参数表，或只在元数据中拼接类名，均不能视为完成。
首批以已生成的有效取值为主；任意输入只有经过真实生成和隔离预览后才能声称生效。

### 5. 按内容类型选择演示环境

| 内容 | 演示重点 |
| --- | --- |
| 间距与尺寸 | 内容、边框、内部和外部间距的边界；实际尺寸；基线与应用后对照 |
| Flex / Grid / 对齐 | 明确父容器与目标子项、主轴和交叉轴、生效前提；可修改内容量与可用空间 |
| 字体与排版 | 使用真实段落，观察换行、行高、截断与容器宽度；保留必要的多语言样本 |
| 颜色、背景、边框与阴影 | 同时展示实际表面与内容；颜色本身是教学对象时保留物理色；条件变化与配色变化分清 |
| 条件与响应式 | 显示作用对象、当前匹配状态及生成条件；区分视口、容器和根文档条件 |
| 动画与过渡 | 提供触发、暂停或重播等适用操作；按需比较时长与缓动，保留减少动态效果模式 |
| 实验性或无可见效果的属性 | 说明支持条件、可观察结果与限制；不使用装饰动画假装目标 CSS 已生效 |

逻辑边始终使用 `s = inline-start`、`e = inline-end`、`u = block-start`、
`n = block-end`，切换 RTL 或书写模式时展示这些既有定义的结果。
普通局部方向演示可以限定在样本内；根语言、根配色等依赖 html 的条件要使用正确文档上下文。
容器宽度控件只影响查询容器，不能标成媒体查询视口切换。

### 6. 四个根保持一致的导航，保留各自内容职责

| 根 | 页内改进方向 | 保留的职责 |
| --- | --- | --- |
| Concepts | 用讲解、步骤、运行示例和相关链接组织学习路径 | 既有章节与前后阅读导航；无需给纯说明页增加 Controls |
| Standard | 按本提案组织可操作的属性学习单元 | 每个属性一个叶子、完整生成词表与规范依据 |
| Official | 在原组件页面选择已有场景或变体，展示真实 DOM 与可复制消费代码 | 现有变体覆盖、结构责任和代码提取；内部 `rows` 不成为用户参数 |
| Icons | 保留集合搜索和网格，页内选择图标、查看名称与复制用法 | 完整集合及别名覆盖、空状态与诚实的复制反馈；彩色图标不套用单色图标的着色承诺 |

一致性体现在导航行为、页面标题、视觉语言、控件反馈与代码操作，
不要求四类内容都套用 Standard 的词表或属性参数布局。
沿用 ink / gray 角色、现有语法高亮和 TeaCSS 样式系统。

## Scope

包含整个 Storybook 的导航不变约束，以及四类页面的页内体验原则；
Standard 是本轮重设计的主要实施对象。共享呈现归属 `@teacss/storybooks`，
各属性和组件保留自己的示例与生效条件；不把展示抽象提升为公开库 API。

首批建议覆盖 padding、margin、flex-direction、condition、responsive、
animation-duration，另用一个现有 Concepts 指南、Official 组件和 lucide 集合验证通用边界。
首批通过后逐类推广 Standard，并对 Official 和 Icons 实施适合各自任务的页内改进。
交付时分别列出已改造、已验证与仍使用旧呈现的页面，样板完成不代表全量完成。

本轮不改变 TeaCSS 语法、CSS 输出、公共导出、shortcut 归属、配置或发布默认值；
不更换侧边栏、路由或搜索，不更名或重排既有 story，不新增导航层级，不发布 npm 或扩展版本。
允许在后续规格中明确所需的官方 Storybook 展示依赖；本文自身不修改运行代码或依赖。

## Rationale

按属性定位符合当前用户的查找方式。将场景移到页内，可在保持入口稳定的同时，
让一个页面完整回答“如何用、效果是什么、为什么没有生效”。
Args 提供可复现状态，真实演示提供因果关系，消费代码提供带走使用的路径，
完整参考继续服务熟悉语法后的精确查询。

仅调整字号和留白不能补齐参数与效果之间的联系。全局启用默认 Autodocs 会引入新的入口，
并暴露与 CSS 学习无关的组件结构。为每个场景创建独立 story 则改变既有导航颗粒度。
本提案选择保留现有 story 身份、重组页内内容，并按需启用 Storybook 原生工具。

完整参考继续延迟渲染；场景按需加载或渲染，避免一次挂载全部交互演示。
代码与演示同源、保留有效 token 和明确浏览器支持，是功能正确性的要求，
不能用视觉一致性或静态截图代替。

## Acceptance

以下是实施的验收方向，具体用例和覆盖矩阵已在上述五份规格中展开：

- **导航**：开发与静态产物的 story ID、标题、顺序和可见层级与实施前基线一致；
  不出现新增 Docs、Playground、场景或 token 叶子。原生搜索、旧链接、返回、独立预览和根展开行为可用。
- **首屏与层级**：在 1280×800 桌面及 390×844 窄屏的默认页面，标题后能直接看到
  核心示例的主要效果和进入调整的入口；320px 与真实 200% 缩放下内容可读、无页面级横向溢出。
- **参数与效果**：页内控件与 Controls 双向同步；场景切换和重置不会留下无效组合，
  类名、使用代码、生成 CSS 与浏览器真实结果一致，刷新分享链接可恢复已支持的状态。
- **使用代码**：复制内容包含必要父级、尺寸、状态或变量上下文，剔除文档包装；
  在最小消费页面中验证。复制失败不报告成功，并提供手动复制路径。
- **完整参考**：保留每个生成 token 的可查阅性和审计覆盖；验证搜索、空状态、清空后焦点恢复，
  详情可由键盘访问，参考选择到演示的适用性清楚，不遗漏难以演示的值。
- **环境与交互**：覆盖浅深色、已注册色板、RTL、适用的书写模式和断点边界；
  检查真实 hover、键盘、焦点、动画减少模式和浏览器支持差异。
- **性能与审计**：记录启动、首屏及长词表展开的前后表现；维持延迟渲染。
  结构和学习审计随批准的新呈现更新，继续检查真实示例、完整词表和正确 CSS，不削弱验收来适配外观。
- **交付**：先执行相关检查与 `docs:build`，再顺序执行 `bun run verify`；
  二者不并行占用构建产物。按[维护指南](../guides/maintaining.md)记录通过项和未验证项。

## Open questions

导航颗粒度、四个根的范围及旧链接保留已经确认，不再作为待决问题。
内容顺序、参数交互和推广范围已进入实施规格；新增的详细契约已完成整组实施与验收。
Code addon、全量页面清单、导航基线与性能对照均有实际验证记录；后续修改继续使用这些门槛。

## References

项目依据：[当前契约](v00-teacss.md)、[已实施的网站规格](../specs/storybook-documentation-site.md)、
[图库维护规则](../guides/storybook-gallery.md)、[共享呈现包](../../packages-integrations/storybooks/README.md)、
[根级角色设计](../knowledge/role-schemes-and-density.md)。
当前契约和维护规则已同步本轮实际交付；证据见[实施记录](../knowledge/storybook-learning-implementation.md)。

Storybook 官方资料，按 10.6 文档于 2026-10-08 核对：

- [Args](https://storybook.js.org/docs/writing-stories/args)：可序列化状态、页内更新和 URL 表达边界。
- [Controls](https://storybook.js.org/docs/essentials/controls)：基于 Args 的参数面板与显式选项。
- [Code panel](https://storybook.js.org/docs/writing-docs/code-panel)：Canvas 内的代码面板及 Source 配置复用。
- [Source](https://storybook.js.org/docs/api/doc-blocks/doc-block-source)：动态代码需要真实 Args 渲染链路。
- [Viewport](https://storybook.js.org/docs/essentials/viewport)：真实预览视口与自定义预设。
- [Measure / Outline](https://storybook.js.org/docs/essentials/measure-and-outline)：元素测量与轮廓工具。
- [Interaction tests](https://storybook.js.org/docs/writing-tests/interaction-testing)：Play 与交互步骤检查。
