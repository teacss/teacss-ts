---
source: v05-enterprise-data-color-profile
status: accepted
priority: P1
target-version: 0.7.2
release: withheld
---

# 数据密集型界面的用色契约

来源：[提案 v05](../proposals/v05-enterprise-data-color-profile.md)，方向与信号色于
2026-10-08 确认，2026-10-09 确认角色内部按 Radix 12 级分区全部使用。本规格把提案的七条原则
写成可验证的契约。全部内容都是向后兼容的新增，目标版本 0.7.2。`accepted` 表示契约已确认，
不表示已实现。编写时基线 `bc7577f8`，根版本 0.7.1。

## 1. 目标与范围

给高信息密度的企业界面一套固定的用色规则：界面只有一个信号色和四个状态色；每个角色按
Radix 的 12 级分区使用全部色阶；每个用途只写一个色号，两种模式共用，对比度不过线时调色板，
不在用法里换色号；实色上的文字用色系自带的 `000` 级；图表直接写色系而不经过角色。
不加阶，不加角色，不加变量组，不引入语义别名层。

包含：用色契约与守门、`000` 级、表面层级约定、图表用色约定、Storybook density 页、
对比度矩阵、文档与 Skill。不包含：控件密度与尺寸、图表组件、`chart` 变量组或生成脚本、
Official 新增带颜色的结构名（Official 保持无色，见
[跨框架样式提案](../proposals/v01-official-cross-framework-styles.md)）。

## 2. 用色契约

### 2.1 界面只写角色，图表只写色系

界面组件、故事、文档示例和 Skill 一律写 `<role>-<step>`：`primary-800`、`neutral-950`、
`failure-900`。色系名只出现在三处：根配置列表（`@primary "lime"`）、图表（§4）和 palette 页。
审计规则：Official 故事与 Storybook 外壳中不得出现 `<family>-<step>` 形式的类名
（`family` 为 32 个色系名之一），`neutral-*` 等角色除外；density 页的图表示例是唯一例外，
以 `data-chart` 容器标记，审计只在该容器内放行色系名。
0.7.1 的 `scripts/official-color-discipline.test.mjs` 对 primary 级数的限制退役，
改为只守这条规则。

### 2.2 12 级分区：角色与中性色同一套

| 级 | Radix | 职责 | 密集界面中的例子 |
| --- | --- | --- | --- |
| 100 | 1 | 应用底 | 面板、表格、表单 |
| 150 | 2 | 次级底 | 页面底、表头、工具栏、下沉区 |
| 200 | 3 | 元素底 | 选中行、软徽标、当前导航项 |
| 300 | 4 | 悬停元素底 | 悬停行 |
| 400 | 5 | 按下、当前元素底 | 当前焦点行 |
| 500 | 6 | 细边框 | 分割线 |
| 600 | 7 | 元素边框 | 输入框、次按钮边 |
| 700 | 8 | 悬停边框 | 悬停输入框边 |
| 800 | 9 | 实色 | 主按钮、实色徽标 |
| 850 | 10 | 悬停实色 | 悬停主按钮 |
| 900 | 11 | 低对比文字 | 次要文字、链接、状态文字、图标 |
| 950 | 12 | 高对比文字 | 正文、标题 |
| 000 | contrast | 实色上的文字 | 主按钮文字 |

primary、四个状态色和 neutral 都按这张表取级，预算限制的是进入界面的角色，不是级。
`neutral-800/850` 作为中性实色很少用，密集界面里它们是第三级文字与图标（800 在 100/150 上
3.2:1，满足图标 3:1）。

### 2.3 `000` 级：实色上的文字

每个色系在 12 个色阶之前多一级 `000`，是 800/850 实色上的文字色，与 Radix 的
contrast color 对应（用户 2026-10-09 定名）。它是普通的级：`lime-000`、`primary-000`、
`text-color:primary-000`、`--color-<family>-000`、`primary-000/50`，同样经角色解析，换主色不改组件。

| 色系 | `000` 值 | 模式 |
| --- | --- | --- |
| `sky mint lime yellow amber` | 本色系浅色表的 950 值，固定 | 两种模式同一值（它们的 800 在两种模式下都亮） |
| `ink` | 浅色 `white`，深色为 `ink` 深色表的 100 值 | 随模式翻转（它的 800 随模式翻转） |
| 其余 26 个色系 | `white` | 两种模式同一值（Radix 第 9 级两种模式同一色） |

`COLOR_STEPS` 变为 13 项，`000` 居首；`theme.modes` 可按色系覆盖；`$reset` 一并清除。
用户自定义色系的 12 个色阶仍必须齐全，`000` 可省略，缺省为 `white`。
只按明度排序的消费者（palette 页的色阶格、图表顺序方案、Skill 的级表）从 100 起，
`000` 单独展示；审计与补全把它当作普通级。

2026-10-09 Chromium 实测（`000` 叠在 800 / 850 上，两种模式）：

| 色系 | 浅色 800 / 850 | 深色 800 / 850 |
| --- | --- | --- |
| `ink` | 15.88 / 12.68 | 16.28 / 14.30 |
| `lime` | 7.06 / 6.41 | 待测（深色 800 比浅色更亮，预期 ≥ 7） |
| `amber` | 6.97 / 6.65 | 待测 |
| `jade` | 3.11 / 3.49 | 同浅色（800 两种模式同值） |
| `red` | 3.84 / 4.28 | 同浅色 |
| `blue` | 3.20 / 3.60 | 同浅色 |

Radix 第 9 级只保证 3:1，矩阵按此断言。`lime` 与 `ink` 实际过 4.5，四个状态色默认色系中
`jade red blue` 的白字只有 3.1–3.8。

**高对比变体。** 正文字号的实色按钮必须达到 4.5:1 的地方（破坏性操作、状态实色徽标），
按 Radix Themes `highContrast` 的做法：`bg-color:<role>-950 text-color:neutral-100`，
悬停与按下不换级，用 `brightness:110@hover`。950 是高对比文字级，`neutral-100` 是应用底，
两种模式下都是最大对比：2026-10-09 全色系实测 `neutral-100` 叠 950 最低 10.7（sky 浅色），
`ink` 18.4。代价是按钮不再是本色相，`lime` 浅色为深橄榄、深色为浅青柠。

**软徽标用 950 文字。** 状态信息优先用软徽标 `<state>-200` 底。实测 900 文字在 200 上浅色模式
`jade` 4.35、`amber` 4.27、`blue` 4.20 不过线，`red` 4.54、`lime` 4.60 刚过；950 文字在 200 上
全色系两种模式最低 9.95。因此软徽标写 `bg-color:<state>-200 text-color:<state>-950`，
对应 Radix soft 变体的 `highContrast`（`accent-12`）。

**淡底上的文字。** `neutral-950` 在 primary 的 200/300/400 上全色系两种模式最低 8.86，
选中、悬停、当前行的正文不需要换色；`neutral-900` 次要文字只保证在 100/150/200 上
（`neutral-400` 上 4.48），300/400 行内的次要文字也写 950。

### 2.4 透明度只用在两处

| 用途 | 写法 | 理由 |
| --- | --- | --- |
| 禁用文字 | `neutral-900/60` | 在白底与选中行上保持同一比例 |
| 遮罩 | `neutral-950/32` | 现有约定 |

选中、悬停、当前行用 primary 的 200/300/400 固定级（2.2），不用透明度；分割线、边框、
表头底边用固定级（`neutral-500/600/700`），不迁移现有 `neutral-500`。

### 2.5 高密度界面用途表

| 用途 | 写法 |
| --- | --- |
| 主文字 / 次要 / 第三级（占位、图标默认） | `neutral-950` / `neutral-900` / `neutral-800` |
| 禁用 | `neutral-900/60` |
| 链接 | `text-color:primary-900`，`decoration-line:underline@hover` |
| 主按钮 / 悬停 | `bg-color:primary-800 text-color:primary-000` / `bg-color:primary-850@hover`；3:1 级 |
| 高对比按钮（破坏性操作等正文字号须 4.5） | `bg-color:<role>-950 text-color:neutral-100`，悬停 `brightness:110@hover` |
| 次按钮 | `bg-color:neutral-100 border-color:neutral-600 text-color:neutral-950`，悬停 `neutral-150` |
| 选中行 / 悬停行 / 当前焦点行 | `bg-color:primary-200` / `primary-300` / `primary-400`；行内文字 `neutral-950` |
| 当前导航项 | `bg-color:primary-200 text-color:primary-900` |
| 表头、工具栏 | `bg-color:neutral-150 border-b-color:neutral-500` |
| 焦点 | `outline-color:focused-900`，显式 `outline-style` 与宽度 |
| 状态文字 / 软徽标 / 实色徽标 | `<state>-900`（100/150 底） / `bg-color:<state>-200 text-color:<state>-950` / `bg-color:<state>-950 text-color:neutral-100` |
| 图标 | 默认 `neutral-800`，悬停 `neutral-950`，选中 `primary-900` |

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

`amber` 与 `blue` 是 `warning` 与 `general` 的默认色系，改动影响所有用户，作为补丁级视觉变更
记入升级说明。其余色系、其余级与所有深色值不动。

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
- palette 页每个色系的色阶格前增加 `000` 格，可复制 `<family>-000`。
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
  改为其 `000` 为深色。palette 故事的级说明已与 2.2 一致，只加 `000` 格。
- Skill：`standard.md` 加一段图表用色与 `000`；`setup.md` 增加企业配置档示例；
  `patterns.md` 的按钮示例改为 `primary-800` + `primary-000`；`upgrading.md` 记录
  `000` 与五个浅色 900 值的变更。主参考总量须保持在 100,000 字节以内，新增内容需等量精简。
- v0 契约在实现后记录 `000`、层级约定与"界面写角色、图表写色系"的边界。

## 7. 文件责任

| 范围 | 入口 |
| --- | --- |
| `000` 级 | `packages-presets/preset-standard/src/themes/colors.ts`、`modes.ts`（`ink` 深色覆盖）、`roles.ts`（`COLOR_STEPS`）、`role-palettes.ts`（角色解析）、`preflights/theme.ts`（变量输出与 on-demand 依赖）、`types.ts` |
| 色板 | `colors.ts` 的 `yellow/orange/amber/blue/cyan` 浅色 900；对应 Storybook palette 快照 |
| 守门 | `scripts/official-color-discipline.test.mjs`（只守色系名，`data-chart` 例外） |
| 对比度矩阵 | `packages-presets/preset-standard/tests/theme-browser-contrast.ts`：2.5 全部用途对，`primary` 以 `ink` 与 `lime` 各跑一轮，四个状态色默认色系一轮，两种模式同一写法；全色系 900/950 文字与 `000` 断言 |
| 词汇 | `stories/standard/_vocab/categories.ts`、`gen-vocab`、`preset-autocomplete.test.mjs`（`<role>-000`） |
| Storybook | `stories/concepts/density/`、`stories/concepts/colors/ColorsPalette.tsx` `000` 格、注册点 |
| 文档与 Skill | §6 所列文件 |

## 8. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. `000`、色板与守门 | `000` 级、变量、角色解析、词汇；§2.6 五处浅色 900；discipline 测试改为只守色系名 | Standard 测试、`check:generated`、补全测试、palette 快照 | 0.7.2 |
| 2. 矩阵 | 对比度矩阵加入 2.5 用途对（ink、lime、状态色）与全色系断言 | 矩阵三引擎通过 | 0.7.2 |
| 3. density 页与文档 | density 页（含图表示例）、palette `000` 格、README、Skill、色板文档对齐 | Storybook 审计、Skill 预算、浏览器检查 | 0.7.2 |
| 4. 层级与选中实测 | 在 density 页按三引擎、两种模式测 200/300/400 选中态与层级差 | 记录数值；层级不足记为色板调整项 | 随 3 |
| 5. v0 契约与升级说明 | 契约记录 `000`、层级与角色/色系边界；升级说明 | 链接检查 | 0.7.2 |

全部步骤完成并通过针对性检查后升版 0.7.2；发布仍需用户另行明确要求。

## 9. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| C01 | Official 故事与外壳扫描 | 无色系名类名（`data-chart` 容器内除外） |
| C02 | 对比度矩阵，primary = ink | 2.5 全部用途对在浅色与深色下：900/950 文字 ≥ 4.5:1，`000` 叠 800/850 ≥ 3:1，`neutral-100` 叠 950 ≥ 4.5，`neutral-950` 叠 200/300/400 ≥ 4.5，图标与焦点 ≥ 3:1，同一写法 |
| C03 | 对比度矩阵，primary = lime | 同上 |
| C04 | 对比度矩阵，四个状态色默认 | `<state>-900` 在 100/150 上 ≥ 4.5；`<state>-950` 在 200 上 ≥ 4.5；`000` 叠 800/850 ≥ 3；`neutral-100` 叠 950 ≥ 4.5 |
| C05 | 全色系断言 | 32 个色系两种模式：900 在 `neutral-100/150` 上 ≥ 4.5；950 在 200 上 ≥ 4.5；`000` 叠 800 ≥ 3；`neutral-100` 叠 950 ≥ 4.5 |
| C06 | density 页三引擎 | 选中 200、悬停 300、焦点 400 在 100/150 斑马行上可区分；层级可辨；记录实测值 |
| C07 | density 页图表示例 | 只写色系，不写角色；不含 `lime` 与 `jade amber red blue`；深色模式随色系翻转 |
| C08 | `000` 级实现 | 32 个色系都有值；`COLOR_STEPS` 13 项且 `000` 居首；色阶格与图表顺序从 100 起；`ink` 深色翻转；自定义色系缺省为 `white`；`$reset` 清除；on-demand 只在引用时输出；补全列出 `<role>-000` |
| C09 | 文档 | 12 级分区表、`000`、企业配置档示例、层级表、透明度两处、图表约定、色板值变更均有记录，链接检查通过；Skill 预算内 |

## 10. 完成状态与开放事项

- 当前：规格已接受，未实施；§2.3 与 §2.6 的数值为 2026-10-09 Chromium 实测（含 900/950 在 200/300/400 上、
  `neutral-100` 在 950 上的全色系两种模式），待三引擎复核，
  亮色系深色模式的 `000` 对比度待测。
- 由实测定稿：§2.6 五处的最终色值；选中态三级在斑马行上的区分度。
- 已定：`000` 命名；自定义色系的 `000` 缺省为 `white`。

## 附录 A：图表推荐配色（文档用，不进入代码）

| 方案 | 推荐 |
| --- | --- |
| 分类 | `indigo teal gold plum sky crimson grass brown` 各 900 级；顺序按 OKLab 色相间距与色盲模拟（deuteranopia、protanopia）排定并在文档中说明 |
| 顺序 | `indigo-300 → indigo-900`；其他色系同理 |
| 发散 | `indigo-900 → neutral-150 → crimson-900`；`plum-900 → neutral-150 → teal-900` |
