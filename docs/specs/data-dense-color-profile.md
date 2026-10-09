---
source: v05-enterprise-data-color-profile
status: done
priority: P1
target-version: 0.7.2
release: published 0.7.2
---

# 数据密集型界面的用色契约

来源：[提案 v05](../proposals/v05-enterprise-data-color-profile.md)，方向与信号色于
2026-10-08 确认，2026-10-09 确认角色内部按 Radix 12 级分区全部使用。本规格把提案的七条原则
写成可验证的契约。全部内容都是向后兼容的新增，目标版本 0.7.2。`accepted` 表示契约已确认，
不表示已实现。编写时基线 `bc7577f8`，根版本 0.7.1。

## 1. 目标与范围

给高信息密度的企业界面一套固定的用色规则：界面只有一个信号色和四个状态色；色阶位置沿用
Radix 的 12 级分区，出场规则沿用 Blueprint，即 neutral 用全部色阶做结构，信号色和状态色只以
少数固定形态出现（§2.2）；每个用途只写一个色号，两种模式共用，对比度不过线时调色板，
不在用法里换色号；品牌面上的文字用色系自带的 `000` 级；图表直接写色系而不经过角色。
不加阶，不加角色，不加变量组，不引入语义别名层。

2026-10-09 第二次修订：此前的版本让每个角色都可用全部 12 级，用户判断这对信息密集型软件
不够聚焦，确认改为形态预算。色板、`000`、层级与矩阵机制不变，改的是用法规则、守门和示例。

包含：用色契约与守门、`000` 级、表面层级约定、图表用色约定、Storybook density 页、
对比度矩阵、文档与 Skill。不包含：控件密度与尺寸（见[排版与尺寸规格](dense-layout-profile.md)）、图表组件、`chart` 变量组或生成脚本、
Official 新增带颜色的结构名（Official 保持无色，见
[跨框架样式提案](../proposals/v01-official-cross-framework-styles.md)）。

## 2. 用色契约

### 2.1 界面只写角色，图表只写色系

界面组件、故事、文档示例和 Skill 一律写 `<role>-<step>`：`primary-800`、`neutral-950`、
`failure-900`。色系名只出现在三处：根配置列表（`@primary "lime"`）、图表（§4）和 palette 页。
审计规则：Official 故事与 Storybook 外壳中不得出现 `<family>-<step>` 形式的类名
（`family` 为 32 个色系名之一），`neutral-*` 等角色除外。代码高亮按 token 种类着色，属于数据色，
`packages-integrations/storybooks/src/highlight.ts` 整文件放行。density 页位于 `stories/concepts/`，
不在审计范围内；它的图表示例以 `data-chart` 容器标记，由页面自身的测试保证色系名只出现在该容器内。
0.7.1 的 `scripts/official-color-discipline.test.mjs` 对 primary 级数的限制退役，
改为只守这条规则。

### 2.2 形态预算：结构全灰，信号四种形态，状态三种形态

Radix 的 12 级回答"每一级放什么颜色"，是色板的词汇表；它不回答"颜色可以在界面的哪里出现"。
预算因此不按角色、不按级数，而按信号允许出现的形态定。

**neutral 承担一切非信号的事，12 级全用：**

| 级 | Radix | 职责 | 密集界面中的例子 |
| --- | --- | --- | --- |
| 100 | 1 | 应用底 | 面板、表格、表单、浮层 |
| 150 | 2 | 次级底 | 页面底、表头、工具栏、下沉区 |
| 200 | 3 | 元素底 | 输入框、次按钮、禁用按钮 |
| 300 | 4 | 悬停元素底 | 悬停行、悬停的次按钮 |
| 400 | 5 | 按下元素底 | 按下的次按钮 |
| 500 | 6 | 细边框 | 分割线、表头底边 |
| 600 | 7 | 元素边框 | 输入框、次按钮边 |
| 700 | 8 | 悬停边框 | 悬停输入框边 |
| 800 / 850 | 9 / 10 | 第三级文字与图标 | 占位、辅助数字、默认图标（800 在 100/150 上 3.2:1） |
| 900 / 950 | 11 / 12 | 文字 | 次要文字 / 正文、标题 |

**primary 只有四种形态：**

| 形态 | 写法 | 出现在哪 |
| --- | --- | --- |
| 品牌面 | `primary-800` 底 + `primary-000` 字，悬停 `primary-850` | 主按钮；一个视图最多一个 |
| 值 | `primary-900`；承载记号时记号写 `neutral-100` | 链接、图标、tab 指示条、当前导航项文字、勾选框与开关的填充、进度与 meter 填充、KPI 强调 |
| 选中 | `primary-200` 底，悬停 `primary-300`；上面的文字写 `neutral-950`（内容）或 `primary-950`（筛选片、当前导航项） | 选中行、选中单元格、选中筛选片、当前导航项底、分页当前页 |
| 焦点 | `focused-900` 描边 | 键盘焦点，包括表格的当前行 |

**四个状态色各只有三种形态：**

| 形态 | 写法 | 出现在哪 |
| --- | --- | --- |
| 字与线 | `<state>-900` | 状态文字、图标、校验边框、标注竖条、评分星、KPI 涨跌 |
| 软标 | `<state>-200` 底 + `<state>-950` 字 | 表格里的状态徽标、标注底、终端里的错误行 |
| 强标 | `<state>-900` 底 + `neutral-100` 字，悬停 `<state>-950` | 破坏性按钮、必须抢眼的徽标 |

**配套规则：**

- 悬停是结构，选中是信号。行悬停写 `neutral-300`，只有选中才出现 primary；选中行再悬停加深到 `primary-300`（用户 2026-10-09 决定保留）。
- 颜色不做边框。唯一的彩色线是 900：校验边框、tab 指示条、标注竖条。
- 面只有两种。品牌面 800 + `000` 只给主按钮；其余一切承载文字或记号的彩色面都是标准面
  900 + `neutral-100`。勾选框、开关轨道也用标准面：亮色品牌的 800 压在页面上只有 1.8:1，
  开关的开关状态会分不清。
- 透明度只有禁用文字和遮罩两处（§2.4）。

> 发布后澄清（2026-10-09，来自 teasim/react 的 0.7.2 迁移；不改变本规格的
> 交付与验收）：品牌面只保证 3:1，浅色 `gold-800` 上白字 3.64:1，须保证 4.5:1
> 文字的组件库默认按钮改用标准面。焦点环在降低透明度的部件（可聚焦的禁用 tab）
> 与图片上写 `focused-950`，64% 透明度下 `focused-900` 只剩约 2.6:1。C01 不变。

允许的级因此是：primary `000 200 300 800 850 900 950`，四个状态色各 `200 900 950`，focused `900`，
neutral 全部。信号与状态合计 20 个可写的值，此前的 12 级全开是 65 个。
守门按这张表拒绝其余级（§9 C01）。

### 2.3 `000` 级：实色上的文字

每个色系在 12 个色阶之前多一级 `000`，是 800/850 实色上的文字色，与 Radix 的
contrast color 对应（用户 2026-10-09 定名）。它是普通的级：`lime-000`、`primary-000`、
`text-color:primary-000`、`--color-<family>-000`、`primary-000/50`，同样经角色解析，换主色不改组件。

| 色系 | `000` 值 | 模式 |
| --- | --- | --- |
| `sky mint lime yellow amber` | 本色系浅色表的 950 值，固定 | 两种模式同一值（它们的 800 在两种模式下都亮） |
| `ink` | 浅色 `white`，深色为 `ink` 深色表的 100 值 | 随模式翻转（它的 800 随模式翻转） |
| 其余 26 个色系 | `white` | 两种模式同一值（Radix 第 9 级两种模式同一色） |

`COLOR_STEPS` 变为 13 项，`000` 居首，`SCALE_STEPS` 是其余 12 级；`@custom --color-<name>-000`
可声明；`theme.modes` 可按色系覆盖。色系缺少 `000` 时，`<family>-000` 解析为
`var(--color-<family>-000, white)`，角色变量同样带 `white` 回退，变量表里不额外生成值。
只展示色阶的地方（palette 页、ThemePreview、图表顺序方案）按 `SCALE_STEPS` 列 12 级，
不列 `000`（用户 2026-10-09 决定）；审计、补全与词汇表把它当作普通级。

2026-10-09 Chromium 实测（`000` 叠在 800 / 850 上，两种模式）：

| 色系 | 浅色 800 / 850 | 深色 800 / 850 |
| --- | --- | --- |
| `ink` | 16.29 / 13.01 | 16.28 / 14.30 |
| `lime` | 7.06 / 6.41 | 7.98 / 9.01 |
| `amber` | 6.97 / 6.65 | 6.97 / 8.39 |
| `jade` | 3.15 / 3.54 | 3.15 / 3.09（850 已按 §2.6 调整） |
| `red` | 3.91 / 4.36 | 3.91 / 3.32 |
| `blue` | 3.26 / 3.67 | 3.26 / 3.08（850 已按 §2.6 调整） |

Radix 第 9 级只保证 3:1，矩阵按此断言。`lime` 与 `ink` 实际过 4.5，四个状态色默认色系中
`jade red blue` 的白字只有 3.1–3.8。

**标准面。** 除主按钮外，一切承载文字或记号的彩色面写 `bg-color:<role>-900 text-color:neutral-100`，
悬停 `<role>-950`。这是 Blueprint "核心色配白字"的面落在 TeaCSS 的 900 上：§2.6 把五个浅色 900
压深之后，`neutral-100` 叠 900 在全部 32 个色系、两种模式下都不低于 4.6:1（浅色最低 teal 4.64，
深色最低 8.1），是全库通用的 AA 组合，并保留色相。悬停态 `neutral-100` 叠 950 最低 10.7。
`000` 因此只服务品牌面；状态色不用 `000`、800、850。

**软徽标用 950 文字。** 状态信息优先用软徽标 `<state>-200` 底。实测 900 文字在 200 上浅色模式
`jade` 4.35、`amber` 4.27、`blue` 4.20 不过线，`red` 4.54、`lime` 4.60 刚过；950 文字在 200 上
全色系两种模式最低 9.95。因此软徽标写 `bg-color:<state>-200 text-color:<state>-950`，
对应 Radix soft 变体的 `highContrast`（`accent-12`）。

**选中底上的文字。** `neutral-950` 与 `neutral-900` 在 `primary-200` 上全色系两种模式分别
最低 8.86 与 4.5 以上（`primary-300` 上同样过线，最弱为浅色 lime 的 `neutral-900` 4.62），选中行的内容不需要换色；筛选片与当前导航项的文字写 `primary-950`
（在 200 上最低 9.95）。

### 2.4 透明度只用在两处

| 用途 | 写法 | 理由 |
| --- | --- | --- |
| 禁用文字 | `neutral-900/60` | 在白底与选中行上保持同一比例 |
| 遮罩 | `neutral-950/32` | 现有约定 |

选中用 `primary-200`、选中再悬停用 `primary-300`、普通悬停用 `neutral-300`（2.2），不用透明度；分割线、边框、
表头底边用固定级（`neutral-500/600/700`），不迁移现有 `neutral-500`。

### 2.5 高密度界面用途表

| 用途 | 写法 |
| --- | --- |
| 主文字 / 次要 / 第三级（占位、图标默认） | `neutral-950` / `neutral-900` / `neutral-800` |
| 禁用 | `neutral-900/60` |
| 链接 | `text-color:primary-900`，`decoration-line:underline@hover` |
| 主按钮（品牌面，一个视图一个） | `bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover`；3:1 级 |
| 标准面按钮（须 4.5 的主操作、破坏性操作） | `bg-color:<role>-900 text-color:neutral-100 bg-color:<role>-950@hover` |
| 次按钮 | `bg-color:neutral-100 border-color:neutral-600 text-color:neutral-950`，悬停 `neutral-150` |
| 行悬停 / 选中行 / 当前行 | `bg-color:neutral-300@hover` / `bg-color:primary-200 bg-color:primary-300@hover`，文字不变 / 焦点描边 |
| 选中筛选片、分页当前页、当前导航项 | `bg-color:primary-200 text-color:primary-950` |
| 勾选框、开关、单选 | 填充 `primary-900`，记号 `neutral-100` |
| 进度、meter、tab 指示条 | `primary-900` |
| 表头、工具栏 | `bg-color:neutral-150 border-b-color:neutral-500` |
| 焦点 | `outline-color:focused-900`，显式 `outline-style` 与宽度 |
| 状态文字、图标、校验边框 | `<state>-900` |
| 软徽标、标注 | `bg-color:<state>-200 text-color:<state>-950` |
| 强徽标 | `bg-color:<state>-900 text-color:neutral-100` |
| 图标 | 默认 `neutral-800`，悬停 `neutral-950`，可操作 `primary-900` |

### 2.6 色板调整

用法只写一个色号，所以对比度不过线的地方改色板值。全部 32 个色系、两种模式的矩阵中，
900 级不满足"在 `neutral-100` 与 `neutral-150` 上 ≥ 4.5"的只有五个浅色值，深色表全部过线：

| 色系浅色 900 | 现值 | 900 / n100 | 900 / n150 | 目标 |
| --- | --- | --- | --- | --- |
| `yellow` | `oklch(57.4% 0.136 81.691)` | 4.33 | 4.22 | 降明度至两项 ≥ 4.5 |
| `orange` | `oklch(59.2% 0.186 46.954)` | 4.26 | 4.15 | 同上 |
| `amber` | `oklch(56.9% 0.144 67.281)` | 4.52 | 4.41 | 同上 |
| `blue` | `oklch(55.8% 0.189 253.01)` | 4.59 | 4.47 | 同上 |
| `cyan` | `oklch(54% 0.127 223.718)` | 4.58 | 4.46 | 同上 |

实施值（只降明度，彩度与色相不变，在 `neutral-150` 上均为 4.56–4.58）：`yellow` 55.4%、
`orange` 56.8%、`amber` 55.9%、`blue` 55.1%、`cyan` 53.4%。

`000` 叠在深色 850 上的矩阵另有两处不过 3:1：`jade` 2.74、`blue` 2.79，它们是 `success` 与
`general` 的默认色系，属于 §9 C04 的必测对。两者的深色 850 降明度到 `0.646` 与 `0.662`，
仍比各自的深色 800 亮，保持 Radix "深色悬停变亮"的方向，实测 3.09 与 3.08。

三引擎复核时 WebKit 测得白字叠 `orange-800` 为 2.99（Chromium、Firefox 取整为 3.0x），
`orange-800` 两种模式由 68.9% 降到 68.3%，实测 3.06。

全色系 C05 只断言 800。另有五个色系的深色 850 叠白字不过 3:1：`cyan` 2.59、`grass` 2.62、
`orange` 2.62、`teal` 2.64、`green` 2.76。修正它们需要让悬停比静止色更暗，改变 Radix 的方向，
本规格不改；需要时另行提案。

`amber` 与 `blue` 是 `warning` 与 `general` 的默认色系，`jade` 是 `success` 的默认色系，
改动影响所有用户，作为补丁级视觉变更记入升级说明。其余色系、其余级与其余深色值不动。

## 3. 表面层级约定

每层一个色号，两种模式共用；模式切换由色板的浅色表与深色表负责。

| 层 | 写法 |
| --- | --- |
| 页面底 | `neutral-150` |
| 面板、表格、表单 | `neutral-100` |
| 下沉区 | `neutral-150` |
| 浮层 | `neutral-100` + `shadow:4x` |

面板靠明度浮出，不加边框；`surface-card/panel/popup/overlay` 保持现状，
高密度界面不使用 `surface-card/panel` 的边框，用 `rd:*` 加上表背景。
Official 不新增带颜色的名称，层级组合由消费端 recipe 承担，TeaCSS 在 density 页演示。
若 §9 实测发现深色下 150 与 100 拉不开，记录为 gray 深色值的调整项，另行提案，本规格不改数值。

## 4. 图表用色约定

图表不经过角色，直接写色系：`fill-color:indigo-900`、`stroke-color:teal-900`、
`bg-color:indigo-300`。色系变量 `--color-<family>-<step>` 已按模式翻转，深色模式下不需要
任何额外写法；图表库需要原始色值时读取同名变量。不新增变量组、生成脚本或运行时生成器。

| 方案 | 写法 | 约束 |
| --- | --- | --- |
| 分类 | 不同色系各取 900 级 | 排除 `lime` 与状态默认色系 `jade amber red blue`；推荐顺序见附录 A |
| 顺序 | 同一色系从浅到深取级，如 `indigo-300 → indigo-900` | 每级一步，步数由产品按级数选；更多步用 `/alpha` 或 `[value]` |
| 发散 | 两个色系的 900 级夹 `neutral-150`，如 `indigo-900 → neutral-150 → crimson-900` | 两端色系取自分类推荐表 |

图表色不进入角色；界面组件不得写色系名（2.1）。推荐顺序只写在文档与 density 页，不进入代码。

## 5. Storybook

- concepts 下新增 `density` 页（story ID `concepts-density--density`，排在 `palette` 之后）：
  用同一组页面底、面板、表格（含斑马行、选中行、悬停行、焦点行）、表单、工具栏、主按钮与
  状态徽标，按 §2–§3 书写，并提供 primary 切换预览（`ink` 与 `lime` 两档，同一份标记）。
  附一个 `data-chart` 容器内只写色系的小型图表或图例示例（分类一行、顺序一行、发散一行）。
- palette 页不列 `000`（用户 2026-10-09 决定），只在角色说明里写明实色上的文字用 `000`。
- Storybook 的 primary 工具栏与 `index.css` 的 `@primary` 列表加入 `lime`，`@focused` 加入 `lime`，
  density 页因此能用同一份标记预览两种主色。
- 注册点同 brands 页先例：`.storybook/preview.tsx` 排序、`navigation-baseline.json`、
  `navigation.ts`、`audit-story-learning.mjs`、`audit-story-structure.test.mjs` 计数、`index.css`
  的 `@source` 排除。

## 6. 文档与 Skill

- README、Standard README、Official README：角色预算、12 级分区表、`000`、透明度两处、
  层级表、图表直接写色系的约定、"一个色号两种模式共用"。
- 色板文档与本规格对齐的三处：`colors.ts` 头注释与 `lime` 段落加入 `000`；
  `skills/teacss/references/standard.md` Choosing a step 的 Primary 列改为与 Neutral 同表，
  删除 "Bright 800/850 need neutral-950, neutral-100@dark text" 一句（两个色号写法，与本规格相悖），
  改为 `text-color:primary-000`；Standard README 的 `lime` 段落（"need dark text in both modes"）
  改为其 `000` 为深色。palette 故事的级说明已与 2.2 一致。
- Skill：`standard.md` 加一段图表用色与 `000`；`setup.md` 增加企业配置档示例；
  `patterns.md` 的按钮示例改为 `primary-800` + `primary-000`；`upgrading.md` 记录
  `000` 与五个浅色 900 值的变更。主参考总量须保持在 150,000 字节以内（用户 2026-10-09 由 100,000 放宽）。
- v0 契约在实现后记录 `000`、层级约定与"界面写角色、图表写色系"的边界。

## 7. 文件责任

| 范围 | 入口 |
| --- | --- |
| `000` 级 | `packages-presets/preset-standard/src/themes/colors.ts`、`modes.ts`（`ink` 深色覆盖）、`roles.ts`（`COLOR_STEPS`）、`role-palettes.ts`（角色解析）、`preflights/theme.ts`（变量输出与 on-demand 依赖）、`types.ts` |
| 色板 | `colors.ts` 的 `yellow/orange/amber/blue/cyan` 浅色 900 与 `orange` 800，`modes.ts` 的 `jade/blue` 深色 850 与 `orange` 800 |
| 守门 | `scripts/official-color-discipline.test.mjs`（只守色系名，`data-chart` 例外） |
| 对比度矩阵 | `packages-presets/preset-standard/tests/theme-browser-contrast.ts`：2.5 全部用途对，`primary` 以 `ink` 与 `lime` 各跑一轮，四个状态色默认色系一轮，两种模式同一写法；全色系 900/950 文字与 `000` 断言 |
| 词汇 | `stories/standard/_vocab/categories.ts`、`gen-vocab`、`preset-autocomplete.test.mjs`（`<role>-000`） |
| Storybook | `stories/concepts/density/`、注册点、primary 工具栏；Official 与外壳的实色写法迁移为 `primary-800` + `primary-000` |
| 文档与 Skill | §6 所列文件 |

## 8. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. `000`、色板与守门 | `000` 级、变量、角色解析、词汇；§2.6 色板值；discipline 测试改为只守色系名 | Standard 测试、`check:generated`、补全测试 | 0.7.2 |
| 2. 矩阵 | 对比度矩阵加入 2.5 用途对（ink、lime、状态色）与全色系断言 | 矩阵三引擎通过 | 0.7.2 |
| 3. density 页与文档 | density 页（含图表示例）、README、Skill、色板文档对齐 | Storybook 审计、Skill 预算、浏览器检查 | 0.7.2 |
| 4. 层级与选中实测 | 在 density 页按三引擎、两种模式测 200/300/400 选中态与层级差 | 记录数值；层级不足记为色板调整项 | 随 3 |
| 5. v0 契约与升级说明 | 契约记录 `000`、层级与角色/色系边界；升级说明 | 链接检查 | 0.7.2 |

全部步骤完成并通过针对性检查后升版 0.7.2；发布仍需用户另行明确要求。

## 9. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| C01 | Official 故事与外壳扫描 | 无色系名类名（`data-chart` 容器内除外）；primary 只用 `000 200 300 800 850 900 950`，四个状态色只用 `200 900 950`，focused 只用 `900` |
| C02 | 对比度矩阵，primary = ink | 2.2 全部形态在浅色与深色下：900 文字在 100/150 上 ≥ 4.5，900 作线与填充 ≥ 3；品牌面 `000` 叠 800/850 ≥ 3；标准面 `neutral-100` 叠 900 与 950 ≥ 4.5；`neutral-950` 与 `neutral-900` 叠 200 与 300 ≥ 4.5，`primary-950` 叠 200 ≥ 4.5；图标与焦点 ≥ 3；同一写法 |
| C03 | 对比度矩阵，primary = lime | 同上 |
| C04 | 对比度矩阵，四个状态色默认 | `<state>-900` 在 100/150 上 ≥ 4.5 且作线 ≥ 3；`<state>-950` 在 200 上 ≥ 4.5；`neutral-100` 叠 900 与 950 ≥ 4.5 |
| C05 | 全色系断言 | 32 个色系两种模式：900 在 `neutral-100/150` 上 ≥ 4.5；`neutral-100` 叠 900 与 950 ≥ 4.5；950 在 200 上 ≥ 4.5；`000` 叠 800 ≥ 3 |
| C06 | density 页三引擎 | 选中 200 在 100/150 斑马行上可区分，悬停 `neutral-300` 在 100/150 上可区分；层级可辨；记录实测值 |
| C07 | density 页图表示例 | 只写色系，不写角色（发散方案的中点 `neutral-150` 除外，见 §4）；不含 `lime` 与 `jade amber red blue`；深色模式随色系翻转 |
| C08 | `000` 级实现 | 32 个色系都有值；`COLOR_STEPS` 13 项且 `000` 居首；palette 与 ThemePreview 只列 12 级；`ink` 深色翻转；缺少 `000` 的色系解析为 `white` 回退；`@custom` 可声明；on-demand 只在引用时输出；词汇表列出 `<family>-000` |
| C09 | 文档 | 形态预算表、`000`、企业配置档示例、层级表、透明度两处、图表约定、色板值变更均有记录，链接检查通过；Skill 预算内 |

## 10. 完成状态与开放事项

- 当前（2026-10-09，第二次修订）：形态预算已实现；守门按角色白名单拒绝其余级；矩阵改为按形态断言
  （`/contrast-dense` 588 项，比值不取整比较；Standard 三引擎各 9,430 项，Official 各 12,357 项，
  Chromium 153.0.8010.12、Firefox 155.0、WebKit 26.6）；Official 与 density 页按 §2.5 迁移：勾选控件、进度、
  meter、聊天气泡、强徽标与破坏性按钮改为标准面，筛选片与分页当前页改为选中态，校验文字、评分星、
  软徽标改为 900 与 200 + 950。三引擎与 `verify` 结果见提交记录。步骤 5 的 v0 契约按惯例在 0.7.2
  发布时记录，升级说明已写入 Skill。
- C06 实测（相邻底色的亮度比；Chromium 值，Firefox 与 WebKit 相差不超过 0.014）：

  | 对比 | 浅色 ink | 浅色 lime | 深色 ink | 深色 lime |
  | --- | --- | --- | --- | --- |
  | 面板 100 / 页面底 150 | 1.026 | 1.026 | 1.074 | 1.074 |
  | 选中 200 / 行 100 | 1.121 | 1.155 | 1.187 | 1.138 |
  | 选中 200 / 斑马 150 | 1.092 | 1.125 | 1.105 | 1.059 |
  | 悬停 `neutral-300` / 行 100 | 1.194 | 1.194 | 1.312 | 1.312 |
  | 悬停 `neutral-300` / 斑马 150 | 1.164 | 1.164 | 1.221 | 1.221 |
  | 悬停 `neutral-300` / 选中 200 | 1.066 | 1.034 | 1.105 | 1.153 |

  各级都可分辨，最弱的是深色 lime 选中行压在斑马行上（1.059）与浅色面板对页面底（1.026），
  都与 Radix 第 1/2、3/4 级的设计间距一致，不改色板。悬停行与选中行在浅色 lime 下亮度只差
  1.034，但一个是灰、一个是青柠淡色，靠色相区分；`ink` 的 200 是灰阶，与悬停靠明度区分（1.066）。
  三引擎相差不超过 0.014。
- 已定：`000` 命名；缺少 `000` 的色系回退为 `white`；palette 页不列 `000`。
- 未处理：五个色系深色 850 叠白字低于 3:1（§2.6），不在必测范围。

## 附录 A：图表推荐配色（文档用，不进入代码）

| 方案 | 推荐 |
| --- | --- |
| 分类 | `indigo teal gold plum sky crimson grass brown` 各 900 级；顺序按 OKLab 色相间距与色盲模拟（deuteranopia、protanopia）排定并在文档中说明 |
| 顺序 | `indigo-300 → indigo-900`；其他色系同理 |
| 发散 | `indigo-900 → neutral-150 → crimson-900`；`plum-900 → neutral-150 → teal-900` |
