---
source: v11-data-semantics-across-surfaces
status: draft
priority: P1
target-version: 待定
---

# 三面一数据契约：含义分类、字典与报告面

来源：[提案 v11](../proposals/v11-data-semantics-across-surfaces.md)，方向 2026-10-10 确认。编写时基线 `55f60bb1`，
根版本 0.7.2。本规格在 [data-dense 用色规格](data-dense-color-profile.md)之上增加三条契约，不改其色板、形态预算与
层级约定；[dense layout 规格](dense-layout-profile.md)的密度档位原样沿用。草案：§11 的开放问题定稿前不实施 T4 以后的任务。

## 1. 目标与范围

同一份资产、租约与 KPI 数据在工作台、分析页、正式报告三个面上，含义到颜色、数字与顺序的映射保持一致。
TeaCSS 提供：含义分类规则（§2）、字典写法（§3）、三面不变量表（§4）、报告面规则（§5）、Storybook 活样本（§6）、
守门（§7）与文档（§8）。

不包含：打印与分页（用户决定）、PDF、图表组件、数值格式化函数、新角色或 `chart` 变量组、不动产字典的内容。

## 2. 含义分类契约

| # | 规则 | 守门 |
| --- | --- | --- |
| M1 | 状态是需要动作或判断的事。只用四个状态角色的已有形态（字与线 `900`，软标 `200` + `950`，强标 `900` + `neutral-100`），并且必须有文字 | 评审；纪律测试守"报告页状态徽标含文字"不可行，按评审 |
| M2 | 类别是名义分组。用字典里的分类名，顺序固定，三面同一个名字 | §7 纪律测试：标记里不出现色系名 |
| M3 | 度量用一个色系的顺序阶（`300 → 900`）；方向用一对发散色夹 `neutral-150`。一个色系在同一产品里只担任一种含义 | 字典文件评审 |
| M4 | 应用组件只写含义名与角色；32 个色系名只出现在字典文件里。这把 v05 的"组件写角色不写色系名"扩展到应用 | §7 纪律测试 |
| M5 | 一个含义在三个面上是同一个名字，解析到同一个 `--color-<family>-<step>` | §7 浏览器一轮 |

方向对的色系由开放问题 1 决定；在此之前字典示例只含类别与顺序阶。

## 3. 字典写法

字典是应用 CSS 入口里的一段，整个产品只有这里出现色系名。两种候选写法都已发布，不改引擎；
计划 T1 用引擎实测后在本节只留一种。

**候选 1（首选）：`@custom` 自定义色系。** 含义即色系名，步级沿用 12 级词汇：

```css
/* 字典：含义 → 色系。类别各取 900；顺序阶按步引用 */
@custom {
  --color-office-900: var(--color-indigo-900);
  --color-retail-900: var(--color-teal-900);
  --color-occupancy-300: var(--color-sky-300);
  --color-occupancy-900: var(--color-sky-900);
}
```

组件写 `fill-color:office-900`、`bg-color:occupancy-300`、`stroke-color:retail-900`。被引用的色系变量随模式翻转，
字典不需要 `@custom dark` 块。T1 要证实的事：引擎接受 `var()` 作为自定义步的值并原样输出；`bg-color:office-900`
在按需输出里带出 `--color-office-900` 与 `--color-indigo-900` 两条定义；深色模式下计算值等于 indigo 的深色 900。

**候选 2（退路）：`$name` 变量。** 字典声明 `--data-office: var(--color-indigo-900)`，组件写 `bg-color:$data-office`。
没有步级词汇，顺序阶要逐步起名（`--data-occupancy-300`）。只在候选 1 的任一证实项失败时采用。

两种写法共同的规则：字典文件只含含义到色系的映射，不含颜色字面量（`#`、`oklch(`），不含角色名。

## 4. 三面不变量表（规范性）

| 项 | 工作台 | 分析页 | 正式报告 | 守门 |
| --- | --- | --- | --- | --- |
| 数据色：类别、顺序、发散 | 字典 | 字典 | 字典 | §7 纪律测试、浏览器一轮 |
| 状态色与状态文字 | 四个状态角色的三种形态 | 同 | 同 | 评审 |
| 数字：`font-variant-numeric:tabular-nums`、`text-align:end`、单位在表头 | 同 | 同 | 同 | 评审 |
| 负数写法、系列顺序、图例顺序 | 应用约定 | 同 | 同 | 应用的事，TeaCSS 只在文档里要求"三面同一个写法" |
| 模式 | 浅或深 | 浅或深 | 只浅（开放问题 4） | §7 浏览器一轮 |
| 信号色 `primary` | 可操作、选中、当前 | 同 | 不出现 | §7 纪律测试 |
| 面的层级 | `neutral-150` 页面底、`neutral-100` 面板，无边框 | 同 | 一页一面 `neutral-100`，节与节用留白和 `divide-color:neutral-500` | 评审 |
| 密度 | `table` 32 行，局部 `compact` | 同 | `table` 32 行，不用 `compact` | §7 纪律测试 |
| 控件 | 全部 | 全部 | 无：`btn`、`input`、`select`、`tab`、`pagination`、`toolbar` 不出现 | §7 纪律测试 |
| 文字 | `text-control` / `text-body` / `text-caption`，标题 `heading-5x` / `heading-3x` | 同 | 正文 `prose-hans`；数据表在 prose 块外用 `table`；KPI `heading-6x tabular-nums` | 评审 |
| 图 | 图例可用 | 图例可用 | 每个系列直接标注在图上，图例可省 | 评审 |

## 5. 报告面规则

- R1 路由：报告路由在 html 上写 `data-css-appearance="light"`（待开放问题 4）；系统深色偏好不影响它，
  这由已发布的"canonical `data-css-appearance` 优先、OS 条件独立"保证。
- R2 标记：不出现 `primary-*`、控件类、`compact`、`@dark`、`@light`，不出现色系名。
- R3 面：`bg-color:neutral-100 text-color:neutral-950`，`max-w:5c m-x:auto p:6`（768 像素），节间 `gap:6`，
  节与节之间 `border-u-width:1 border-color:neutral-500`。不用 `surface-*`、不用阴影。
- R4 状态：软标形态（`<state>-200` + `<state>-950`）加文字，与工作台同一组类。
- R5 图：每个系列在图上直接标注名字与值；图例若存在，顺序与字典顺序一致。
- R6 字体：正文 `prose-hans`；是否用 `classic` 衬线待开放问题 4，若用则先补中文衬线回退再启用。

## 6. Storybook

- `index.css` 加入示例字典（§3 定稿的写法），注释标明"教学示例，内容归应用"。示例含义：类别
  `office`（写字楼）、`retail`（商业）、`residential`（住宅）、`industrial`（产业园）、`other`（其他），
  分别取 `indigo teal gold plum brown` 的 900；顺序阶 `occupancy`（出租率）取 `sky` 的 `300 500 700 800 900`。
  方向对待开放问题 1 后补入。
- `concepts/density` 页：图表面板的 `CATEGORICAL`、`SEQUENTIAL`、`DIVERGING` 改为含义名；资产行加"类别"列，
  用 `status` 圆点承载类别色；面板文字改为"图表写字典，字典写色系"。页面其余部分不变。
- 共用数据：资产行、类别与出租率数据抽到 `stories/concepts/data/portfolio.ts`，两页同一个模块。
- 新增 `concepts/report` 页（story ID `concepts-report--report`，排在 `density` 之后）：一页报告，含标题、
  摘要段落（`prose-hans`）、三个 KPI（`heading-6x tabular-nums`）、同一张资产表（`table`，类别圆点与状态软标）、
  一个按类别分组的条形图例与一个出租率顺序阶，全部按 §4、§5 书写。工具栏切换 primary 或模式，报告页不应变化
  （模式见开放问题 4：若"只浅"成立，报告页在深色全局下仍以浅色呈现的做法在 T4 决定，候选是故事装饰器在 html 写
  `data-css-appearance="light"` 并在卸载时恢复）。
- 注册点同 density 页先例：`.storybook/preview.tsx` 排序、`navigation-baseline.json`、`navigation.ts`、
  `audit-story-learning.mjs`、`audit-story-structure.test.mjs` 计数、`index.css` 的 `@source` 排除。

## 7. 守门

**纪律测试** `scripts/story-surface-discipline.test.mjs`，扫描 `stories/concepts/density/**/*.tsx` 与
`stories/concepts/report/**/*.tsx`（排除 `.test.`）：

- 两页：类名串中不出现 32 个色系名中的任何一个（`indigo-900`、`bg-color:teal-300` 之类）；允许七个角色名与字典含义名。
- 报告页另加：不出现 `primary-`、`btn`、`input`、`select`、`tab`、`pagination`、`toolbar`、`compact`、`@dark`、`@light`。
- 自检：给定样例串，断言允许项通过、禁止项各被报出一次。
- 字典文件（`index.css`）不扫描；它是色系名唯一允许出现的地方。

**浏览器一轮**，沿用 `check:browser` 的矩阵机制（v05 §6 先例）：

- 同一含义同一值：density 页与 report 页里带同一含义类（如 `office-900`）的元素，计算后的颜色相等；浅色与深色各一次。
- 报告只浅（待开放问题 4）：模拟 `prefers-color-scheme: dark`，报告路由 html 带 `data-css-appearance="light"`，
  `bg-color:neutral-100` 的计算值等于浅色表的 gray 100。
- 字典翻转：深色模式下 `office-900` 的计算值等于 `--color-indigo-900` 的深色值。

## 8. 文档与 Skill

- README Presets 段：在"Primary creates emphasis…"之后加一段：含义三类、字典写法、三面不变量的一句话与链接。
- Skill `design.md` Color 段：加"含义三类"表与三面不变量表的精简版（模式、信号色、控件、密度、图四行）。
- Skill `standard.md` Customization 段：加字典写法（§3 定稿的一种）与规则"色系名只在字典里"。
- Skill `patterns.md`：Table 段后加"Report"模式（§5 的 R3 至 R5 的标记样例）与不动产字典示例。
- Skill 主参考总量保持在 150,000 字节以内（现 113,357）。
- v0 契约在实现后记录：含义三类、字典写法、报告面规则属于使用约定，不属于引擎行为。
- 升级指南：本规格向后兼容，不新增条目；若 T1 导致 Standard 改动，另记。

## 9. 文件责任

| 区域 | 文件 |
| --- | --- |
| 字典与数据 | `index.css`；`stories/concepts/data/portfolio.ts` |
| density 页 | `stories/concepts/density/DensityPage.tsx` |
| report 页 | `stories/concepts/report/ReportPage.tsx`、`report.stories.tsx` 与 §6 的注册点 |
| 守门 | `scripts/story-surface-discipline.test.mjs`；`check:browser` 的新一轮 |
| 文档 | `README.md`；`skills/teacss/references/{design,standard,patterns}.md`；`docs/proposals/v00-teacss.md`（实现后） |

## 10. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| DS01 | T1 字典实测 | §3 只留一种写法；三项证实（或退路的理由）记录在 §12 |
| DS02 | 纪律测试 | 两页零违规；自检样例通过；对改造前的 density 页运行报出 8 处色系名（预期失败） |
| DS03 | 同一含义同一值 | 浏览器一轮，两页、两种模式，计算颜色相等 |
| DS04 | 报告只浅 | 系统深色偏好下报告路由为浅色表（待开放问题 4） |
| DS05 | Storybook 目检 | density 页图表面板与资产表类别列、report 页整页；切换 primary 两页数据色不变 |
| DS06 | Skill | 预算测试与链接检查通过 |
| DS07 | 门禁 | `bun run verify` 退出码 0；`bun run check:browser` 三引擎通过 |

## 11. 开放问题

与提案相同，定稿后在此记录决定：

1. 方向对用一对数据色还是状态色；用数据色时取哪两个色系（候选 `crimson` 负 / `grass` 正，或提案附录 A 的 `plum` / `teal`）。
2. 状态与类别的边界：空置、装修中、处置中。
3. 字典归属：应用仓库还是 Teasim 共享层。
4. 报告面只浅色是否成立；正文是否用 `classic` 衬线。
5. 版本。

## 12. 完成状态

- 2026-10-10：草案。T1 未执行；§3 两种候选写法待实测。
