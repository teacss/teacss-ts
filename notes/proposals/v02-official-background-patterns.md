---
status: accepted
priority: P2
target-version: 0.6.7
---

# Official 背景图案：12 项 bg-pattern 公共目录

提案日期与范围确认日期：2026-10-06。承接 [Official 跨框架样式提案](v01-official-cross-framework-styles.md)。
已确认采用 `bg-pattern-*` 前缀，提供 12 种纯背景图像图案：排除 `letter-grid`、`fading-hatch`
以及使用 mask 的 `honeycomb`、`concentric-squares`，将 `line-grid` 定义为透明底的纯横线。
当前目录替代此前三项及十四项范围。

**2026-10-06 用户已接受提案及完整落地方案；TeaCSS 实现与 Storybook 验收已通过，npm 与 VS Code 扩展 0.6.7 已发布；Aster 真实 TeaCSS 消费验收及 master 迁移交付已完成。**
[完整落地方案](../specs/v02.1-background-pattern-geometry.md)已补齐主副墨色接口、
逐项叶子、代码接入、迁移顺序和验收，并纳入 Storybook 图案展示优化及四个一级目录默认展开。
新名称从已发布的 npm 0.6.7 起可用，0.6.6 不包含它们。
运行及迁移证据见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/official-background-patterns.md)；
当前发布行为继续以 [v0 契约](v00-teacss.md)为准；用户授权的目标版本为 0.6.7。

## 1. 目标与归属

Official 提供有限、可发现、按需生成的背景图案目录，使普通 HTML、Astro 和 React
可以消费相同的绘制几何。每个名称定义独立的图案预设、默认几何与可覆盖边界。

| 层级 | 职责 |
| --- | --- |
| Standard | 现有背景、渐变、自定义属性与条件规则；不增加 `bg-pattern:*` 语法 |
| Official | 注册 `bg-pattern-*` 裸 shortcut，拥有绘制几何和必要绘制结构的明确契约 |
| Aster / 其他消费端 | 配色、内容、组件布局、DOM/slot、variant 选择与本地 recipe |

不增加共享 recipe 包、背景运行时包、公共 metadata API 或 Classes 家族冲突分组。
Official 不隐式启用 Standard；普通 HTML 消费不要求安装 `@teacss/classes`。

### 1.1 公共目录的准入

[Official commons](../specs/official-commons.md)的既有规则要求至少两个有意义的声明。
本次为下表明确登记的图案目录批准受限例外：一条复杂 `background-image` 也可以定义完整图案，
不为凑声明数量添加无用的 repeat、size 或布局属性。既有 commons 的一般门槛保持原适用范围。

准入依据是独立图案几何和可描述、可验证的用途；不要求每项已有跨组件重复，
也不把整个目录描述为已经证明的等价去重。仅能通过现有尺寸和颜色覆盖表达的重复名称不单独注册。
不据此无限增加角度、密度或色板变体。

## 2. 确认的 12 项目录

| 公共类名 | 绘制职责 |
| --- | --- |
| `bg-pattern-graph-paper` | 两层居中正交 1px 网格，默认 20px 周期 |
| `bg-pattern-dot-grid` | 点阵，默认 16px 周期、1px 核心与 1.5px 透明边界 |
| `bg-pattern-checkerboard` | 锥形渐变棋盘格，默认 64px 周期 |
| `bg-pattern-checkerboard-grid` | 两层居中网格叠加棋盘格，保留 32/32/64px 图层关系 |
| `bg-pattern-fine-grain` | 两个错位的细颗粒图层，默认 6px 周期 |
| `bg-pattern-sparse-grain` | 两个不同分布及半径的颗粒图层，默认 72/96px 周期 |
| `bg-pattern-crosshatch-art` | 四个角度的交叉线纹理，保留色标及层序 |
| `bg-pattern-diagonal-stripes` | 45° 宽斜条纹，保留 2px 空白与 2px 笔画 |
| `bg-pattern-dense-hatch` | 135° 密集细斜线，1px 笔画、5px 周期 |
| `bg-pattern-diagonal` | 45° 细斜线，1px 笔画、12px 周期 |
| `bg-pattern-reverse-diagonal` | -45° 细斜线，1px 笔画、12px 周期 |
| `bg-pattern-line-grid` | 透明底居中横线，1px 笔画、默认 24px 周期；不含原版 168° 底色渐变 |

十二项均使用背景图像绘制，不占用伪元素、不引入 mask 或额外绘制层；各项仍有不同的背景属性集合。
四种斜线作为有限预设保留：它们的笔画、周期和相位不能仅靠 `bg-size` 完整互换，
本轮不为合并这些名称而增加角度或笔画参数系统。

### 2.1 四项排除及一个重新设计

| Aster variant | 决定 | 原因与消费路径 |
| --- | --- | --- |
| `letter-grid` | 不注册独立公共名称 | 与 graph-paper 同为两层正交 1px 网格；仅 24px 尺寸和颜色不同，可由现有属性完整表达 |
| `fading-hatch` | 完整效果留在 Aster | 用一层渐变覆盖到指定底色，而非把线条渐隐为透明；依赖表面配色，属于消费端合成 |
| `honeycomb` | 完整效果留在 Aster | 使用 SVG mask 与伪元素，超出本目录的纯背景图像范围 |
| `concentric-squares` | 完整效果留在 Aster | 同上，保留原 mask 几何与绘制结构 |
| `line-grid` | Official 仅提供纯横线 | 这是新的公共设计；Aster 原来的横线加不透明渐变底色继续本地维护，不能声称二者视觉等价 |

`letter-grid` 没有新增几何：graph-paper 的 20px 周期可直接覆盖成 24px，
颜色通过既有输入选择；为这一组合另设名称会重复公共能力，Aster 的 variant 与旧变量仍保留。

`fading-hatch` 的淡出层从透明过渡到 `neutral-100`。当宿主是图片、另一个渐变或其他底色时，
会显露指定表面的色带。支持它需要额外的表面配色契约；这里选择只公共化透明底几何，
把这种场景相关合成留给消费端。这是目录职责的取舍，并非认为淡出效果无法实现。

因此 Aster 仍保留全部 16 个 variant；公共图案目录不要求与框架视觉预设一一对应。

## 3. 绘制与消费边界

### 3.1 名称、颜色与默认值

公共名称统一使用 `bg-pattern-*`，每项独立，不要求额外 `bg-pattern` 基础类。
不使用 `bg-pattern--*` 依赖型变体。公共类名与新颜色变量使用 `bg-pattern` 前缀；
Aster 组件名、slot、既有 `--background-pattern-line` 及文件路径不改名。

主颜色输入采用 `--bg-pattern-primary-color`，缺省画笔为 `currentColor`，输入包含最终透明度。
`checkerboard-grid`、`fine-grain`、`sparse-grain` 存在两种墨色，须有有限的副色入口才能还原原图；
第二个输入为 `--bg-pattern-neutral-color`，缺省回退到主墨色；逐层映射统一定义在落地方案中。
不绑定具体角色色板、不新增全局 theme token、不隐式二次降低消费者传入颜色的透明度。

默认物理几何不随 RTL、writing-mode、根字体或 `--scaling` 自动改变。
`bg-size` 只覆盖背景图像尺寸，不能承诺修改重复渐变内部的固定色标。
尺寸、位置、repeat、颜色继承和嵌套覆盖应逐项记录，不把十二项描述成同一种输出结构。

### 3.2 仅背景绘制

所有公共图案只拥有其必要的背景图像及尺寸等背景属性，不使用 `background` shorthand，
不设置宿主布局、定位、isolation、z-index、overflow、mask、opacity、文字、底色或伪元素。
绘制面积与内容由消费端提供；图案不能裁切内容与焦点或拦截交互。

两个被排除的 mask 图案继续由 Aster 管理原有 SVG、`::before`、包含块与叠放。
本轮不设计公共 mask 图案接口，也不保留待定的装饰层承载任务。

### 3.3 条件、覆盖与图层

使用静态完整类名，调用端 recipe 负责单选。相同条件下的两个图案不能依赖 class 字符串顺序竞争；
Classes 保持裸 shortcut 的独立身份，不展开几何，也不增加背景家族互斥规则。

同绘制属性的基础图案与断点覆盖可以沿用已有条件排序，例如：

```text
bg-pattern-graph-paper bg-pattern-dot-grid@md
```

更换图案不等于清除旧图案的全部属性；涉及旧 size、position、repeat 或不同图层列表时，
须逐项验证状态进入和退出，并使用互斥条件或明确复位。

原子属性覆盖沿用当前层级和重要性规则。迁移到 shortcuts 层后，`revert-layer` 的回退目标会变化：
在已验证的 graph-paper 样例中，开启 layers 时旧原子类被合并移除，结果为 none/auto，
新 shortcut 仍位于下层，会被恢复。须记录该差异，不能笼统承诺所有覆盖完全等价。
图案隐藏用 `bg-image:none`，复位尺寸用 `bg-size:auto`；多墨色图案不能只将主墨色设为透明就认为完全隐藏。

两个图案类不会自动拼成多层图像。复杂图层继续由消费端持有完整 image/size/position/repeat 列表，
或使用它已经拥有的装饰层。不为组合这些图案新增图层拼接协议。

## 4. Aster 迁移边界

保留 `BackgroundPattern`、`BackgroundGradient`、两个 recipe 的现有导出、slot、默认 variant、
无效运行时输入回退、属性过滤、隐藏行为和以下 root defaults：

```text
w:100% min-inline-size:0 overflow-wrap:anywhere bg-color:neutral-100 text-color:neutral-950 d:none@[[hidden]:not([hidden="until-found"i])]
```

迁移分为三类，不能以公共名称总数推算迁移完成数：

- 十一个同名图案：在逐项颜色、覆盖和绘制验证通过后，改用对应 `bg-pattern-*`。
  用户追加的网格居中调整由 checkerboard-grid、graph-paper 和 letter-grid 采用；
  这三项以独立的新相位参考验收，其他 Pattern 继续旧/新等价，见实施规格。
- `letter-grid`：可改用 `bg-pattern-graph-paper`，覆盖为 `bg-size:[24px_24px,24px_24px]`，
  将 `color-mix(in oklab, var(--background-pattern-line, var(--color-neutral-700)) 40%, transparent)`
  作为本地画笔输入；保留 `--background-pattern-line`，不注册新公共别名。
- `honeycomb`、`concentric-squares`、`fading-hatch` 与原有 `line-grid`：四项完整效果继续留在 Aster；
  不改写两个 mask 图案，纯横线的 Official 新设计不自动替换原 line-grid。
  不能简单并列一个图案类和一个渐变类来宣称保留了原来的背景图层。

Aster 因此最多有十二个 variant 可在本轮复用公共图案，但须按实际验证分别报告。
消费者继续拥有角色、阶位、混色空间、透明度和原有多墨色关系；不能统一替换成同一笔画色。
现有字符串快照应拆为公共几何、本地颜色和真实绘制检查，保留有意义的断言。

TeaCSS 必须先产出确实包含新 API 的包构建，消费者再使用明确的构建或版本接入。
框架迁移、发布和依赖升级分别记录结果；本次确认文档不代表授权发布。

## 5. Gradient：20 项继续由消费端维护

| 当前 variant | 首批决定 | 理由及可能的后续研究 |
| --- | --- | --- |
| `soft-spotlight` | 留本地，继续组合 Standard | 已直接使用 `bg-g:radial` 和 `g-*`，没有新的公共原子能力缺口 |
| `aurora` | 留本地 | 四组有独立位置、范围和透明度的光斑，不是通用渐变类型 |
| `coral-glow` | 留本地 | 光斑结构与 ruby/orange/warning 配色共同构成完整效果 |
| `honey-ember` | 留本地 | 与其他 glow 相似但参数并不相同，不宣称只换颜色就等价 |
| `mint-lagoon` | 留本地 | 保留具体色板、中心和半径；通用结构须另行证明 |
| `sunset-bloom` | 留本地 | 具体配色与多光斑布局属于视觉预设 |
| `tropical-tide` | 留本地 | 同上，不为名称对称批量注册 |
| `arc-bands` | 留本地 | 多层椭圆带与底色关系是具体设计 |
| `ink-wash` | 留本地 | 中性色也属于配色选择，不因“neutral”自动公共化 |
| `sand-drift` | 留本地 | 地平线光斑和沙色底层是具体设计 |
| `sunrise-horizon` | 留本地 | 日出位置、色带及光斑属于完整构图 |
| `frost-mesh` | 留本地，记录网格结构候选 | 网格与渐变同属一个多层图像；公共图案类不能直接叠加 |
| `olive-mesh` | 留本地，记录网格结构候选 | 与方格纸存在几何关联，但尺寸、色彩和背景层不同 |
| `halftone-pop` | 留本地，记录点阵结构候选 | 三层错位点阵、位置列表和底色必须共同验证 |
| `lime-halftone` | 留本地，记录点阵结构候选 | 小点阵与光晕、底色组合，不复制为另一个 dot-grid 名称 |
| `linen-weave` | 留本地 | 交叉纹理、暗角和底色是一套效果 |
| `rain-prism` | 留本地 | 多角度雨线与棱镜色带是一套效果 |
| `paper-fold` | 留本地 | 折痕位置及阴影与纸色相互依赖 |
| `cherry-petal` | 留本地 | 多个离散颗粒、尺寸列表和底色共同定义效果 |
| `terrazzo-fragment` | 留本地 | 多色颗粒的位置和图层顺序属于具体设计 |

后续渐变公共化须同时满足：明确的跨场景用途、与配色分离的稳定几何、完整图层和参数契约、
不被现有 Standard 组合覆盖的独立价值、实际消费者验证。不能为了凑满一套 API
新建空的 `background-gradient.ts`，也不引入多层渐变参数 DSL 或通用背景图层拼接运行时。


## 6. 实施与验收

[完整落地方案](../specs/v02.1-background-pattern-geometry.md)记录逐项 CSS、局部颜色接口、文件清单、
Storybook 接入、Aster 精确迁移、registry/包消费及阶段验收，按其中的顺序实施。
Storybook 将 Concepts、Standard、Official、Icons 四根目录默认全部展开，保留内部分类的原生交互；
图案页以统一样例尺寸比较三组共 12 项，并提供随全局配色变化的实际样例及可复制代码。
提案负责方向与理由，规格负责行为与验收，避免维护两套叶子定义。

实现使用现有 Official commons 聚合与 Standard 叶子规则；拟新增
`packages-presets/preset-official/src/commons/background-pattern.ts`，不增加包级导出或手写公共注册 API。
补齐命名 guardrails、直接生成、扫描、recipe、`@apply`、on-demand 依赖、浏览器与 Storybook 消费验证。
同步 README、Skill 和既有生成数据；仅在功能实现并验证后更新当前契约。

验收必须区分：

1. 十二项全部可生成、无未匹配叶子；单项按需输出、不无条件带入整套目录。
2. 全部图案只写背景绘制所需属性，不引入 mask、伪元素、宿主布局或层叠副作用。
3. 纯横线无底色；四个排除项没有独立公共名称；双色图案不损失图层的画笔关系。
4. layers 开/关、压缩开/关、三种 preflight 模式，以及 Chromium/Firefox/WebKit 的真实绘制。
5. 条件恢复、重要性、`revert-layer`、自定义颜色、嵌套、方向/尺度和可读性。
6. Storybook 四根默认展开、手动折叠和主题切换正常；图案比较、窄屏、复制及深链接均有真实页面验收。
7. Aster 十六个 variant、默认回退及二十个 Gradient 不回归；新公共 line-grid 不冒充原版等价迁移。

按 [维护指南](../guides/maintaining.md)执行 focused/full checks，`docs:build` 与 `verify` 串行。
背景 fixture 接入现有浏览器入口之后才能声称 `check:browser` 覆盖本功能。
保存运行提交、工具链、断言及失败记录；仅启动服务器、外层 matched 或写好测试不算验收通过。

分别测量未引用、仅一个图案、全部十二项及完整 Aster recipe 扫描的最终 CSS 与包体积。
不承诺名称变短会减少 CSS，也不为新增功能放宽包体积门槛。
来源和必要归属沿固定源码核查；未完成时不把跨仓库移动当作已经完成来源确认。

## 7. 审查证据与交付状态

| 仓库 | 固定审查基线 | 证据 |
| --- | --- | --- |
| TeaCSS | `f834436d14fb48b5e8fcbe9c8aeea6ba17f013fc`，0.6.6 | 当前契约、commons、Standard/Core/Classes 管线及既有验证入口 |
| Astrosim | `4606ba969708da04e81e42b9d6efeb80305819e5` | 完整 Pattern/Gradient recipe、封装及测试 |
| Reactsim | `4a36cc4bfdf867ae122bafddd2516def52e84517` | graph-paper 的真实等价几何，以及同名 Gradient 使用不同 DOM/blur/颗粒结构的反例 |

Reactsim 的 graph-paper 与 Aster 都是 20px 周期、1px 线宽的双线性渐变；dot-grid 则不是同一几何。
Reactsim 已有独立网格装饰层可以复用方格纸，不能据此宣称整套 Gradient 可以等价迁移。

初稿仅在远端环境核对源码与文档，未运行 Bun 门槛。后续审查用临时配置验证了最初三个图案的
36 组生成/压缩输出，以及 Chromium 中 graph-paper/dot-grid 的断点覆盖和 `revert-layer` 差异。
随后用最终变量名完成 72 组 Core 单项生成及各自的 LightningCSS 优化，合计 144 份结果，
另有 12 组局部颜色输入和 on-demand 依赖检查通过。以上是实施前历史 probe，
不能代替正式源码、真实绘制、扫描和消费验收；后续正式结果记录在实施计划。

前一轮命名修订的链接、lint 和差异检查通过，完整 `bun run verify` 被依赖审计阻断。
实施阶段已通过独立补丁升级解决审计阻断，无新增豁免；后续交付仍按仓库要求重新验证。
TeaCSS 能力完成、消费迁移完成及包已发布须分别报告，不以文档状态替代运行时验收。

## 8. 依据与源文件

当前仓库入口：[当前契约](v00-teacss.md)、[跨框架提案](v01-official-cross-framework-styles.md)、
[commons 规格](../specs/official-commons.md)、[维护指南](../guides/maintaining.md)、
[Official README](../../packages-presets/preset-official/README.md)、
[语法参考](../../skills/teacss/references/syntax.md)。

固定审查证据：

- [TeaCSS commons 聚合](https://github.com/teacss/teacss-ts/blob/f834436d14fb48b5e8fcbe9c8aeea6ba17f013fc/packages-presets/preset-official/src/commons/index.ts)
  与 [Official 注册](https://github.com/teacss/teacss-ts/blob/f834436d14fb48b5e8fcbe9c8aeea6ba17f013fc/packages-presets/preset-official/src/index.ts)。
- [Pattern 导出](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-pattern/index.ts)、
  [Astro 封装](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-pattern/BackgroundPattern.astro)、
  [完整 recipe](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-pattern/index.recipe.ts)、
  [现有测试](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-pattern/index.test.ts)。
- [Gradient Astro 封装](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-gradient/BackgroundGradient.astro)
  与 [完整 recipe](https://github.com/teasim/astrosim/blob/4606ba969708da04e81e42b9d6efeb80305819e5/packages/aster/src/background-gradient/index.recipe.ts)。
- [CSS Backgrounds Level 3](https://www.w3.org/TR/css-backgrounds-3/)：图层顺序、相关属性列表与 shorthand 边界。
- [CSS Custom Properties Level 1](https://www.w3.org/TR/css-variables-1/)：自定义属性、fallback 与非法计算值。

上述 CSS 标准依据用于说明浏览器语义，不替代 TeaCSS 生成、优化和消费环境中的实际验证。

- [Reactsim Pattern recipe](https://github.com/teasim/reactsim/blob/4a36cc4bfdf867ae122bafddd2516def52e84517/packages/blocks/src/background-pattern/BackgroundPattern.recipe.tsx)
  与 [Gradient artwork](https://github.com/teasim/reactsim/blob/4a36cc4bfdf867ae122bafddd2516def52e84517/packages/blocks/src/background-gradient/BackgroundGradient.art.ts)。
- [CSS Cascade Level 5：revert-layer](https://www.w3.org/TR/css-cascade-5/#revert-layer)。
