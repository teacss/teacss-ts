---
status: proposed
priority: P2
target-version: unassigned
---

# Official 背景绘制能力：通用图案与渐变预设的分层

提案日期：2026-10-06。本文承接 [Official 跨框架样式提案](v01-official-cross-framework-styles.md)，
将其中允许公共化的背景几何落实为有限范围的实施建议。

**本次交付仅为提案及提案索引，不实现组件、不修改现行 specs 或当前契约、不升级依赖、不发布包。**
文中的新 shortcut、变量契约和拟新增文件均为提议，不是当前可用 API。
目标发布版本在规格确认时确定；不将本提案擅自并入已完成的 0.6.1–0.6.3 迁移。

## 1. 结论与完成边界

把通用背景绘制能力放入 TeaCSS Official，而不是把 Aster 的两个组件整体搬入。

| 层级 | 拥有的职责 | 不拥有的职责 |
| --- | --- | --- |
| Standard | 现有 `bg-image:`、`bg-size:`、`bg-repeat:`、`bg-position:`、`bg-g:`、`g-*`、颜色及自定义属性规则 | 背景产品预设、裸 shortcut、框架组件 |
| Official | 独立可用、用途明确的背景几何组合；精确的默认绘制与覆盖契约 | Aster 色板、内容布局、DOM、props、运行时状态 |
| Aster / 其他消费端 | 本地 recipe、完整视觉预设、默认配色、组件及 slot、属性过滤、variant 选择 | 复制已公共化的几何实现，或导入另一框架的 recipe |

首批只新增以下三个独立公共组合：

- `background-pattern-graph-paper`：方格纸。
- `background-pattern-dot-grid`：点阵。
- `background-pattern-checkerboard`：棋盘格。

Aster 的 `BackgroundPattern`、`BackgroundGradient` 及两个 recipe 导出继续保留。
首批迁移前三种图案的绘制叶子；其余 13 种 pattern、全部 20 种 gradient 继续由 Aster 维护。
渐变的几何筛选保留在本提案内，但**首批不注册任何 `background-gradient-*` shortcut**。

不新增共享 recipe 包、背景专用运行时包、React/Astro 适配器、Core 解析协议、全局主题 token，
也不为背景家族新增 Classes 冲突分组。首批完成不以迁移全部背景效果或 Reactsim 为条件。

## 2. 审查基线与现状

| 仓库 | 审查基线 | 已审查内容 |
| --- | --- | --- |
| TeaCSS | `f834436d14fb48b5e8fcbe9c8aeea6ba17f013fc`，工作区版本 `0.6.6` | AGENTS、维护指南、当前契约、跨框架提案、Official commons 规格、注册入口、README、语法说明与根脚本 |
| Astrosim | `4606ba969708da04e81e42b9d6efeb80305819e5` | 两个完整背景 recipe、两个 Astro 组件、Pattern 导出入口及测试 |

工作区包版本与 `v00-teacss.md` 标注的 implemented-contract 版本不是同一指标；本次不顺带修订版本记录。
源文件证据固定到本节提交，见文末。数量是 recipe 中的 variant 数，不是生产调用次数或跨框架复用证明。
本次没有构建或运行两个仓库，也没有审查全部第三方消费者。

### 2.1 两个组件是薄封装，recipe 才拥有背景效果

Pattern 的 `index.ts` 只导出 `BackgroundPattern.astro`。两个 Astro 组件均将有效 variant 交给
本地 recipe，过滤调用方不能占用的属性，然后渲染一个带默认 slot 的 `div`。
Pattern 的缺省及无效运行时 variant 回退到 `graph-paper`；Gradient 回退到 `aurora`。
二者分别拥有 `data-slot="background-pattern/root"`、`data-slot="background-gradient/root"`。

两个 recipe 的 root defaults 相同：

```text
w:100% min-inline-size:0 overflow-wrap:anywhere bg-color:neutral-100 text-color:neutral-950 d:none@[[hidden]:not([hidden="until-found"i])]
```

这些是 Aster 内容容器、主题与隐藏策略，不是公共背景几何。迁移时留在本地，
不借机移除隐藏保护、改变 `until-found` 行为、替换容器结构或重命名 slot。

### 2.2 既有规范如何约束本提案

[Official commons 规格](../specs/official-commons.md)要求独立公共组合至少有两个有意义的声明，
并具有明确用途；数量本身不是准入依据。现有跨框架提案允许共享可组合的视觉几何，
但把整套背景纹理设计留给区块所有者。

首批三项每项拥有 `background-image` 与 `background-size` 两个共同定义图案的声明。
它们是从单一 Aster family 提炼的**明确用途的新公共组合**，不是已经证实的跨组件等价重复。
实施前须用普通 HTML 和本仓库 React Storybook 消费样例证明独立用途，再验证 Aster 的还原路径。
样例不等于生产使用证据，也不代表已经完成 Reactsim 集成。

图案的固定像素值是本次明确提出的绘制几何默认值，不是布局尺寸或全局间距。
批准时在背景专项 spec 中写明这一边界；不能把布局 commons 的限制机械照搬，
也不能借“视觉几何”名义允许所有产品配色和装饰进入 Official。

## 3. 完整迁移清单

### 3.1 Pattern：16 项逐项处理

| 当前 variant | 当前绘制方式 | 首批决定与后续边界 |
| --- | --- | --- |
| `graph-paper` | 两层线性渐变，20px 方格 | 提取为首批公共组合；保留两层方向与 1px 线宽 |
| `dot-grid` | 径向渐变，16px 周期 | 提取为首批公共组合；保留 1px 实心核心、1.5px 透明边界 |
| `checkerboard` | 锥形渐变，64px 周期 | 提取为首批公共组合；保留四象限色标顺序 |
| `checkerboard-grid` | 两层网格叠加棋盘格，32/32/64px | 留本地；是单一多层图像，不允许用两个公共类相加冒充等价组合 |
| `letter-grid` | 两层网格、24px 周期、专用线色入口 | 首批留本地；后续可评估 graph-paper 加尺寸和颜色覆盖，不新增同义公共名 |
| `fine-grain` | 两个错位径向图层，6px 周期 | 候选，暂不注册；先证明低分辨率可见性、几何用途和独立消费价值 |
| `sparse-grain` | 两个不等周期径向图层，72/96px | 候选，暂不注册；不能仅当作 dot-grid 的尺寸别名 |
| `honeycomb` | SVG mask、`::before`、相对定位及 isolation | 暂不下沉；先定义装饰层和叠放所有权，不能隐式占用宿主伪元素 |
| `concentric-squares` | SVG mask、`::before`、相对定位及 isolation | 暂不下沉；保留现有 mask 几何，不以近似渐变替代 |
| `crosshatch-art` | 四个角度的 repeating-linear-gradient，单条图像声明 | 留本地；不能为满足两个声明的门槛添加无关样式 |
| `diagonal-stripes` | 45deg 重复斜线，单条图像声明 | 留本地；不注册单 utility 的语义别名 |
| `dense-hatch` | 135deg 密集斜线，单条图像声明 | 留本地；不穷举角度和密度名称 |
| `diagonal` | 45deg 细斜线，单条图像声明 | 留本地；继续由 Standard 任意值表达 |
| `reverse-diagonal` | -45deg 细斜线，单条图像声明 | 留本地；物理角度不随 RTL 偷换 |
| `fading-hatch` | 遮罩式底色渐变叠加斜线，单条图像声明 | 留本地；淡出依赖底色，不得在内容容器上加 mask 或 opacity 代替 |
| `line-grid` | 横线加不透明底色渐变，两个尺寸层 | 留本地；包含成套底色设计，声明数量不自动构成准入资格 |

`letter-grid` 的 `--background-pattern-line` 是现有 Aster 局部契约，首批不改名、不迁移，
也不把它注册成 Official 变量别名。

### 3.2 Gradient：20 项逐项分类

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

## 4. 首批公共接口与精确绘制契约

### 4.1 名称与注册位置

采用 `family-descriptor`，每个名字独立完整，不依赖同元素上的额外基础类。
不注册无职责的 `background-pattern` 基础类，不使用 `background-pattern--graph-paper`，
不新增 `bg-pattern:*` 这一套 Standard 语法。

拟新增 `packages-presets/preset-official/src/commons/background-pattern.ts`，
导出模块内供 commons 聚合使用的 `backgroundPatternShortcuts: CustomShortcut[]`。
在现有 `src/commons/index.ts` 中导入并展开；沿用 Official 的现有 preset 注册路径。
不增加包级导出、子路径、metadata API 或另一个手写名称注册表。

### 4.2 完整叶子展开

以下是拟议展开，实施时须由现有 Standard 匹配并生成完整 CSS。
不得只断言外层 shortcut 被识别，而忽略某条叶子未生成。

**`background-pattern-graph-paper`**

```text
bg-image:[linear-gradient(to_right,var(--background-pattern-color,currentColor)_1px,transparent_1px),linear-gradient(to_bottom,var(--background-pattern-color,currentColor)_1px,transparent_1px)]
bg-size:[20px_20px]
```

**`background-pattern-dot-grid`**

```text
bg-image:[radial-gradient(circle,var(--background-pattern-color,currentColor)_0_1px,transparent_1.5px)]
bg-size:[16px_16px]
```

**`background-pattern-checkerboard`**

```text
bg-image:[conic-gradient(var(--background-pattern-color,currentColor)_25%,transparent_0_50%,var(--background-pattern-color,currentColor)_0_75%,transparent_0)]
bg-size:[64px_64px]
```

每项恰好拥有 `background-image` 与 `background-size` 两个绘制属性，不使用 `background` shorthand。
不额外写入 `background-repeat`、`background-position`、`background-origin`、`background-clip`
或 `background-attachment`。普通未定制元素沿用浏览器的重复和定位初值；宿主已经指定的值继续有效。
例如调用方的 `bg-repeat:no-repeat` 会关闭平铺，这不是保证任何宿主条件下都呈现完整网格的接口。

### 4.3 唯一颜色输入

| 输入 | 默认与语义 | 约束 |
| --- | --- | --- |
| `--background-pattern-color` | 未提供时使用本元素的 `currentColor`；输入是最终图案颜色，包含需要的透明度 | 不绑定 `neutral`、`primary`、命名色板或固定浅色；不新增全局 token |
| `bg-size:*` | 默认分别为 20/16/64 CSS px | 覆盖现有属性，不另造 `--background-pattern-size` 或尺寸变体 |
| `bg-position:*` / `bg-repeat:*` | 由浏览器初值或调用方已有样式决定 | 直接使用 Standard，不增加位置和重复模式别名 |
| `bg-color:*` / `text-color:*` | Official 不设置这两项 | 底色与前景色由消费者负责；改变底色不应隐式重着色图案 |

变量只在图像值的 `var()` 中读取；不在 `html`、通配选择器或每个 shortcut 中注入变量默认声明，
不注册 `@property`，不向 Standard theme 增加映射。该输入按普通自定义属性规则继承；
嵌套消费者需要独立颜色时应在自身显式赋值。`currentColor` 是无配色依赖的默认画笔，
不是“自动合适的低对比背景”；展示内容时应单独指定图案颜色并检查可读性。

缺失变量使用 fallback；非法颜色值仍遵循浏览器的计算值处理，不增加 JavaScript 验证或静默纠错。
要隐藏图案可以提供 `transparent` 或显式覆盖 `bg-image:none`，不能对承载正文的元素整体降透明度。
自定义变量中的角色颜色引用须被 on-demand preflight 正确追踪，不能为了让测试通过而只启用 full preflight。

### 4.4 几何与副作用

所有角度、背景坐标和瓦片尺寸是物理绘制坐标，不随 RTL 或 writing-mode 自动旋转。
默认像素值不随根字体或 `--scaling` 变化。调整 `bg-size` 改变平铺周期，
不保证等比例缩放 1px 线宽或点阵的 1px/1.5px 半径；需要另一种笔画几何时继续用 Standard 自定义图像。

首批不得设置：宽高、min-size、padding、gap、overflow、position、isolation、z-index、
文字换行、文字颜色、底色、opacity、filter、mask、pointer-events、display、content 或伪元素。
不要求额外 DOM、不下载图片、不加入客户端脚本、不裁切 slot，也不影响焦点轮廓。
元素须由内容或调用方提供可绘制面积；图案类本身不创造高度。

这使首批区别于 `honeycomb` 和 `concentric-squares`：后两者的伪元素、mask、负 z-index、
圆角继承及 containing block 是另一个明确需要设计的契约，不包含在首批。

## 5. 消费方式与覆盖规则

### 5.1 普通 HTML 与独立框架消费

以下示例仅在新能力实施后成立。CSS 入口仍显式启用两个 preset：

```css
@presets "standard,official";
@source "./src/**/*.{html,astro,ts,tsx}";
@teacss;
```

```html
<section
  class="background-pattern-graph-paper bg-color:neutral-100 text-color:neutral-950 p:6"
  style="--background-pattern-color: color-mix(in oklab, currentColor 15%, transparent)"
>
  背景只负责装饰，正文和布局由页面负责。
</section>
```

示例中的 15% 是该页面的选择，不是 Official 默认值。React 使用同一个公共类名，
自己的 recipe 自行选择颜色和 props，不导入 Aster recipe。
普通 HTML 路径不需要安装或调用 `@teacss/classes`。

### 5.2 单选、覆盖和图层组合是三件事

**选择图案：** 同一元素在同一激活条件下只选一个 pattern 名称。
由有限 variant 映射决定，不通过字符串拼接生成类名。需要响应式切换时，
使用完整静态类名和互斥条件；不依赖 DOM class 排列顺序解决两个活动图案之间的竞争。

**覆盖属性：** `bg-size:`、`bg-position:`、`bg-repeat:`、`bg-image:` 和图案颜色变量
按现有 Standard/Official 层级及重要性规则覆盖；必须在 layers 开/关、压缩开/关、条件和
`!` 组合中验证。`bg-image:none` 可以去掉图案，但不会自动删除该 shortcut 的尺寸声明。
更换图像并不等于完全复位所有背景属性，调用方须明确需要覆盖的属性。

**组合图层：** 两个图案 class，或图案 class 与一个 gradient class，并不会相加为两层图像。
需要叠加时，在本地 recipe 中明确提供一条完整 `background-image` 列表及匹配的 size/position/repeat，
或由消费端拥有显式装饰层。首个图像绘制在最上层，列表长度和顺序必须一起验证。
不提供隐式拼接、图层合并或图案优先级机制。

`cn()` 和 recipe 不展开新背景 shortcut，也不为其注册同家族互斥规则。
当前 Classes 已有的 numbered typography 特例不推广到背景家族。
测试必须确认不同背景裸名称仍有独立身份，不能把“最后一个词获胜”写成这次的新运行时行为。

## 6. Aster 迁移契约

### 6.1 首批仅替换三个 variant 的几何叶子

保留第 2.1 节完整 defaults、两个 Astro 文件、exports、slot、属性过滤、默认 variant
及无效运行时输入回退。首批三个 variant 的目标 root 组合如下：

| Variant | 拟替换的本地 root 内容 |
| --- | --- |
| `graph-paper` | `background-pattern-graph-paper $background-pattern-color:[color-mix(in_oklab,var(--color-neutral-700)_55%,transparent)]` |
| `dot-grid` | `background-pattern-dot-grid $background-pattern-color:[color-mix(in_oklab,var(--color-neutral-700)_70%,transparent)]` |
| `checkerboard` | `background-pattern-checkerboard $background-pattern-color:[color-mix(in_oklab,var(--color-neutral-700)_40%,transparent)]` |

`$background-pattern-color:` 使用现有自定义属性声明语法，实际生成 `--background-pattern-color`。
颜色混合的空间、角色阶位及百分比仍由 Aster 拥有。Official 不对传入颜色二次降低透明度。
调用方 `className` 中的属性覆盖继续经既有路径处理，须覆盖其变量覆盖、尺寸覆盖和隐藏行为。

上述是迁移映射，不是要求删掉其余 13 项。不得把 `letter-grid` 的变量一起改名，
不得删除组件以迫使用户改写 HTML，也不得保留三份已下沉几何作为永久 fallback。

### 6.2 视觉等价不等于 class 字符串不变

迁移后 class 字符串和生成 CSS 的组织方式会变化；需要证明的是背景绘制、内容行为与可覆盖性。
现有 Pattern 测试直接检查原始 `linear-gradient` token、颜色百分比正则和 `bg-size` 字符串；
这些断言需要拆成公共几何输出测试、本地配色测试和实际消费测试。

不能简单删除或放宽断言来让测试通过。尤其要保留：16 个有效 variant、默认回退、
属性所有权、无客户端脚本、蜂窝隔离、letter-grid 变量、前景可读性及图层顺序。
字符串颜色检查不能替代使用生成 CSS 的 computed-style 与截图比较；存在 oklab 混色时，
不能仅用另一色彩空间的近似计算声称已证明像素等价。

### 6.3 跨仓库交付与兼容

TeaCSS 先产出可验证的包构建，再由独立 Astrosim 任务使用明确的提交或包版本接入。
未发布阶段可用已构建的本地产物验证；正式发布和消费依赖升级均为独立授权动作。
不能在 Astrosim 写入新类名，却继续使用不含这些 shortcut 的 Official 版本。

保留现有 Aster 组件不是新增旧 API 兼容层，而是维持框架职责。此次不引入旧名别名、
弃用窗口、版本探测或双份 recipe，不恢复既有 0.6.1 命名迁移已删除的写法。
迁移完成后同步测试、fixtures、Storybook、README 和相关 Skill；跨仓库未验证时不得标注迁移完成。

## 7. 拟改文件与实施步骤

### 7.1 本次文档交付

| 路径 | 动作 |
| --- | --- |
| `docs/proposals/v02-official-background-patterns.md` | 新增本文 |
| `docs/proposals/index.md` | 增加提案入口，状态为 proposed，版本未指定 |

不修改 `v00-teacss.md`、现行 specs、源码、package.json、lockfile、生成文件或 Astrosim。

### 7.2 批准后的实施清单

以下新文件均为计划路径，不声称已经存在：

| 范围 | 文件或目录 | 动作 |
| --- | --- | --- |
| 精确规格 | `docs/specs/v02.1-background-pattern-geometry.md`（拟新增） | 固定三项名称、叶子、颜色输入、默认值、副作用和覆盖契约 |
| 集成规格 | `docs/specs/v02.2-background-pattern-integration.md`（拟新增） | 固定扫描、测试、浏览器、Aster 接入和验收任务；更新 specs 索引 |
| Official | `packages-presets/preset-official/src/commons/background-pattern.ts`（拟新增） | 三个 `CustomShortcut`，没有额外公共导出 |
| Official 注册 | `packages-presets/preset-official/src/commons/index.ts` | 接入现有聚合，不另建注册机制 |
| 单元与集成测试 | `packages-presets/preset-official/tests/` | 增加背景专项测试，扩展现有命名及声明 guardrails |
| Classes 回归 | `packages-engine/classes/` 的既有测试 | 验证裸名称、原子覆盖和 recipe 选择；不改冲突策略 |
| 浏览器 | `packages-presets/preset-official/tests/` 与既有浏览器运行入口 | 复用现有模式矩阵；新增可自动计数的背景断言和截图 |
| 展示 | `stories/official/commons/background-pattern.stories.tsx`（拟新增） | 裸用、配色、尺寸覆盖、嵌套、错误组合对照；沿用现有 Storybook 结构 |
| 文档与生成数据 | Official README、相关 Skill、既有词汇生成管线 | 实现后同步；由现有生成器产出，不手写并行清单 |
| 当前状态 | `docs/proposals/v00-teacss.md` | 仅在能力实际实现并验证后更新 |
| Astrosim 独立任务 | 两背景组件目录、相关消费测试/文档/Skill、依赖清单 | 首批只替换三个 Pattern 的几何，Gradient 保留；按实际依赖改最小范围 |

### 7.3 按依赖推进，不提前宣称完成

| 阶段 | 交付 | 前置与完成标准 |
| --- | --- | --- |
| P0：规格与基线 | 两份专项 spec、固定基线与旧版样例、来源核查 | 复核源码未漂移；确认颜色变量、默认值和公开名称无已有消费者冲突；核查配方来源及许可证要求 |
| P1：失败测试 | 生成 CSS、无副作用、覆盖与扫描测试 | 新名称未实现时测试因缺少目标行为失败，而不是因环境或测试夹具失效 |
| P2：最小实现 | 三项 commons 与现有聚合接入 | P1 转绿；不修改 Standard/Core 语法或 Classes 公共策略 |
| P3：真实消费 | 普通 HTML、React Storybook、浏览器报告 | 验证实际生成 CSS，不把 JSX/DOM 字符串快照当成浏览器证明 |
| P4：文档与包验证 | README/Skill/生成数据、focused tests、完整 verify | 记录精确工具链和结果；文档构建与 verify 串行运行 |
| P5：Aster 接入 | 三项几何迁移及新旧对照 | 使用确实包含新 API 的构建；保留其余 variants 与属性契约；发布/升级另行授权 |
| P6：收尾 | 两仓库结果和体积记录 | 明确分别标记 TeaCSS 能力完成、Aster 迁移完成、包已发布；不合并成一个模糊状态 |

若精确覆盖契约无法由现有管线满足，暂停该项接入，记录差异并评估最小修正；
不能通过临时 Core 特判、背景专用合并表或无条件 `!important` 绕过问题。

## 8. 验证矩阵与命令

### 8.1 功能与回归

| 维度 | 必须证明的结果 |
| --- | --- |
| 精确 CSS | 三项分别输出完整 image 与 size；层数、方向、色标和周期与第 4 节一致；无未匹配叶子 |
| 准入和命名 | 三个有限名称、独立身份、无空 base、无 `--` 依赖型变体、无单规则别名 |
| 负面副作用 | 不写入第 4.4 节禁止属性；不产生伪元素、全局 token、主题作用域或外部请求 |
| 按需生成 | 未扫描到背景名称时不生成背景选择器；仅一个名称时只生成该项；三个名称时结果完整 |
| 入口一致性 | 直接 Core、静态 HTML、TS/TSX recipe 和 `@apply` 路径；保留并验证消费源码的 include/扫描配置 |
| Preflight | full / on-demand / disabled；currentColor 裸用不依赖主题；消费者角色变量的依赖完整 |
| 层与优化 | layers 开/关 × minify 开/关，与三个 preflight 模式构成 12 种基础生成模式 |
| 覆盖 | size/position/repeat/image/颜色变量，普通与 important、条件切换及恢复；不依赖 class 字符串顺序 |
| Classes | 新裸名称互不吞并；recipe 单选得到目标名称；属性覆盖保持既有语义，不增加背景分组 |
| 颜色 | currentColor、显式颜色、transparent、缺失/无效变量、嵌套继承与局部覆盖；根级 light/dark 和角色切换 |
| 绘制 | Chromium / Firefox / WebKit；320/768/1280px 视口、至少 DPR 1/2 样本；检查线缝、点阵核心和棋盘交界 |
| 方向与尺度 | LTR/RTL、横排/竖排、根字体 16/32px、scaling 1/.5；默认物理几何不被改写 |
| 内容与无障碍 | 正文、链接和键盘焦点仍可读可操作；hidden/until-found 保持消费端契约；forced-colors 不强制保留纹理 |
| Aster 等价 | 原/新三项在相同主题、容器与覆盖下对照；默认回退和其余 13 项不回归；Gradient 原有行为不变 |

纹理仅是装饰，不能作为表达状态或重要信息的唯一方式。高对比模式或背景关闭时，
正文和控件仍须成立；不添加 `forced-color-adjust:none` 保住装饰。
首批没有动画，不能顺带增加动画或 reduced-motion 分支。

### 8.2 执行方式

沿用根 package.json 锁定的工具链；本次基线为 `bun@1.4.2`。实施时至少执行：

```sh
bun install --frozen-lockfile
bun test packages-presets/preset-official packages-engine/classes
bun run check:generated
bun run docs:build
bun run verify
bunx --no-install playwright install chromium firefox webkit
bun run check:browser
```

`docs:build` 与 `verify` 必须串行；`verify` 重建包产物后再开展浏览器验证。
背景 fixture 须接入既有浏览器运行入口后，才能声称 `check:browser` 覆盖了本提案；
否则另列实际执行的 fixture 和结果。框架消费端执行其当前仓库规定的 focused/full checks，
本提案不臆造 Astrosim 的脚本名称。

保存运行提交、Bun/浏览器版本、生成模式、断言数、截图及失败详情。
启动服务器、HTTP 200、外层 matched、测试源码已写好，均不能当作验收通过。

## 9. 扫描、体积与收益记录

主要收益是公共几何只有一个维护位置、无需框架即可消费、配色与组件职责分离。
不承诺类名变短会自动减少最终 CSS，也不承诺所有消费端 JavaScript 变小。

至少测量以下四组，记录源码 token 数、生成选择器/声明数、raw/minified/gzip CSS、
相关包及 recipe 产物变化；相同提交、工具链、配置和样例才可比较：

| 样例 | 目的 |
| --- | --- |
| 未引用图案 | 确认无新增背景 CSS；另行记录 preset 包定义本身的体积成本 |
| 仅静态引用一个公共图案 | 确认最小消费输出，不被整套预设带入 |
| 同时引用三个公共图案 | 检查去重与增量，不把不同图案误合并 |
| 完整 Aster recipe 与发布产物扫描 | 比较真实消费者；源码包含全部 variants 时，不声称单页选择一个 variant 就只扫描到一个 |

不得为了得到更漂亮的结果隐藏 variant 字符串、删掉 include 标记或大范围 safelist 后不计入成本。
尺寸/配色复用造成的变化须用最终产物解释，不能用源码字符数代替体积收益。
本提案不填入未测得的节省比例或性能数字，也不为新增功能放宽现有包体积门槛。

## 10. 风险、替代方案与回退

| 风险或替代 | 决定 |
| --- | --- |
| 全部留 Aster | 保留完整设计的合理归属，但通用几何继续依赖框架；因此只提取三项 |
| 全部搬到 Official | 拒绝：把角色色板、伪元素所有权和视觉作品变成公共维护负担 |
| 新建共享 recipe 包 | 拒绝：违背已确定的跨框架边界，并要求消费端共享 props/variant 语义 |
| 放入 Standard | 拒绝：重复基础渐变能力，并把产品组合引入原子词汇层 |
| 为每种密度/角度/颜色注册名称 | 拒绝：独立参数继续用 Standard；不扩大公共名称矩阵 |
| 用伪元素统一全部图案 | 首批拒绝：引入无必要 DOM/层叠副作用；复杂 mask 后续单独设计 |
| 自定义变量导致默认颜色或 on-demand 失效 | 用实际生成和主题矩阵验证；Aster 在本地还原配色，Official 不补全局 token |
| class 覆盖与 `background-image` 列表被误解 | 明确单选与图层区别；保留反例和覆盖测试 |
| 图案来源存在第三方许可条件 | 实施前核对来源和许可，保留必要归属；不把同作者仓库间移动视为许可已自动核清 |

未发布时，以单一实现为单位回退 TeaCSS 新增项与对应消费迁移，不长期保留双份几何。
已经发布或已有外部消费者时，删除公共名称属于新的接口变更，须单独评估消费者和版本策略；
不能用本提案的“最小实现”授权静默移除已经发布的 API。

## 11. 首批验收清单

以下全部是未来实施验收项，本次文档提交不勾选：

- [ ] 两份专项规格已确认，公开名称及颜色输入无冲突，来源核查完成。
- [ ] Official 仅新增三项 pattern，按第 4 节完整输出，没有空 base 或 gradient 预设。
- [ ] Standard/Core 的语言和 Classes 公共冲突策略不变，未增加新运行时依赖或主题 token。
- [ ] HTML 与 React Storybook 使用相同公共 CSS，仍各自拥有布局和配色。
- [ ] 静态扫描、`@apply`、on-demand 变量依赖及 12 种生成模式通过。
- [ ] 属性覆盖、方向/尺度、三浏览器绘制、嵌套颜色、内容和焦点检查通过。
- [ ] Aster 三项几何仅维护于 Official；defaults、variants、exports、slot、隐藏及属性过滤不变。
- [ ] Aster 其余 13 个 pattern 与全部 20 个 gradient 不回归；复杂伪元素图案未被机械迁移。
- [ ] 两仓库按实际范围完成测试、文档、Skill、生成产物与依赖接入验证。
- [ ] 体积和扫描行为有真实记录；完成、消费迁移与发布状态分别报告。

## 12. 本次提案交付的验证状态

本次仅核对远端源码与规范、文档结构、链接目标和索引增量，不执行运行时代码迁移。
本次环境没有 Bun，且容器无法解析 GitHub 主机以拉取完整工作区；
因此未运行 `bun run verify`、文档构建、单元测试或浏览器矩阵，不声明这些检查通过。

按照仓库“文档也需完整 verify”的门槛，文档先保存到独立提案分支并提交 Draft PR，
在合并 `master` 前补跑完整门槛。此限制不等于提案中的功能测试失败，也不代表功能已经实现。

## 13. 依据与源文件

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
