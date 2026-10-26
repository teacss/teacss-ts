---
source: v11-data-semantics-across-surfaces
status: done
priority: P1
target-version: 0.8.0
---

# 三面一数据契约：含义分类、别名字典与报告面

来源：[提案 v11](../proposals/v11-data-semantics-across-surfaces.md)，方向 2026-10-10 确认，同日第二次修订改为别名语句。
编写时基线 `8df7e647`，根版本 0.7.2。本规格在 [data-dense 用色规格](data-dense-color-profile.md)之上增加三条契约，
不改其色板、形态预算与层级约定；[dense layout 规格](dense-layout-profile.md)的密度档位原样沿用。
2026-10-10 开放问题 1 至 4 由用户答复（§11），规格转为 accepted；版本定为 0.8.0。

## 1. 目标与范围

同一份资产、租约与 KPI 数据在工作台、分析页、正式报告三个面上，含义到颜色、数字与顺序的映射保持一致。
TeaCSS 提供：含义分类规则（§2）、别名语句与 `@focused` 列表的删除（§3）、三面不变量表（§4）、报告面规则（§5）、
Storybook 活样本（§6）、守门（§7）与文档（§8）。

不包含：打印与分页（用户决定）、PDF、图表组件、数值格式化函数、新角色或 `chart` 变量组、按模式绑不同色系、
列表或 html 切换形式的别名、改动其余六个 `@<role>` 列表（含把角色名做成可选项）、不动产字典的内容。

与既有契约的关系（2026-10-10 复审）：保留 v05 的形态预算、层级、`000`、对比度矩阵与"界面写角色"；保留 0.6.2 的
六个角色列表与 html 选择、`data-css-appearance`、"自定义名只能用于 utility"。取代两处：
[0.6.2.1](v0.6.2.1-role-color-schemes.md) 中 focused 的 html 选择（§3.5）；v05 的"图表直接写色系"细化为
"图表写字典名，字典写色系"（§2 M4），v05 对库生成 `chart` 变量组的排除不变。

## 2. 含义分类契约

| # | 规则 | 守门 |
| --- | --- | --- |
| M1 | 状态是需要动作或判断的事。只用四个状态角色的已有形态（字与线 `900`，软标 `200` + `950`，强标 `900` + `neutral-100`），并且必须有文字 | 评审 |
| M2 | 类别是名义分组。用字典里的含义名，顺序固定，三面同一个名字 | §7 纪律测试：标记里不出现色系名 |
| M3 | 度量用一个含义名的顺序阶（`300 → 900`）；方向用站点字典里的一对含义名夹 `neutral-150`，不借用状态角色，TeaCSS 不规定色系。一个色系在同一产品里只担任一种含义 | 字典文件评审 |
| M4 | 应用组件只写含义名与角色；32 个色系名只出现在字典里。这把 v05 的"组件写角色不写色系名"扩展到应用 | §7 纪律测试 |
| M5 | 一个含义在三个面上是同一个名字，解析到同一个 `--color-<family>-<step>` | §7 浏览器一轮 |

方向对的色系由站点定；示例字典里的一对只示范写法。

## 3. 别名语句：`@custom <name> "<family>";`

字典是应用入口 CSS 里的几条别名语句，整个产品只有这里出现色系名。

### 3.1 语法

- 顶层语句，与 `@shortcut <name> "<expansion>";` 同形：`@custom office "indigo";`。块形式 `@custom { }` 与
  `@custom <mode> { }` 不变；两种形式按终止符区分。
- 允许出现在入口 CSS 及其 `@import`；`@source` 匹配的 CSS 不注册（与块形式相同）。
- `<name>`：与色板名同一正则（小写 kebab-case），末段不能是纯数字（`rent-900` 会与 `name-step` 解析打架）。
  可以是七个角色之一，含义是改该角色的默认色板（§3.2）；否则不得与内置色系、已按步注册的自定义色系或已有别名重名。
- `"<family>"`：一个带引号的名字，无逗号、无多余参数。目标必须是解析后 theme 里带全部 12 级的色系
  （内置色系，或已按步注册完整的自定义色系），不能是另一个别名。角色作目标只有一种情况：`focused` 可绑
  `primary` 或 `neutral`（角色跟随角色，与默认的 focused → neutral 同一做法）；其它角色与别名不能以角色为目标，
  环因此不可能出现。`<name>` 是角色时目标规则相同；角色默认绑到完整的自定义色系今天就没有校验拦着
  （按步 `@custom` 透传），语句不改这一点，html 上的 `data-css-<role>` 值仍只接受内置色板。
- 不支持 `@custom dark office "sky";`：模式差异只能按步覆盖（§3.2）。

### 3.2 语义

- 展开：一条语句等于一个基础 `@custom` 块里的 13 条声明 `--color-<name>-<step>: var(--color-<family>-<step>)`，
  `000` 在内。展开结果按源码顺序与其它 `@custom` 块一起进 `customToTheme`，后声明者胜：别名之后的按步块或模式块
  覆盖单步；别名之前的同名按步声明被别名覆盖。
- 输出：按需 preflight 只输出用到的步，并顺着 `var()` 带出被引用的 `--color-<family>-<step>`；两种模式的值由目标色系的
  模式表决定，别名不生成模式块。
- 使用：所有颜色属性（`bg-color:office-300`、`fill-color:office-900`、`stroke-color:retail-900`），`/alpha` 与条件照常；
  `office-000` 是 `office-800`、`office-850` 上的文字。
- 角色：`@primary "office"` 继续被内置物理色板校验拒绝。
- 运行时：在 html 上覆盖 `--color-office-900` 即换色，不需要重建。
- 编辑器：补全从 `theme.colors` 生成，别名注册后 `office-*` 自动出现；语句本身有语义着色。
- 角色：`<name>` 是角色时，展开覆盖 `theme.colors.<role>` 的默认映射。引擎里角色本来就是默认值为
  `var(--color-<default>-<step>)` 的色系（`themes/colors.ts` 末尾），所以这是同一个展开，不另加机制。
  `@<role>` 列表照旧生成 html 候选选择器并叠在默认之上；没有列表时 html 上的 `data-css-<role>` 继续被忽略。
  `000` 一律展开为 `var(--color-<family>-000, white)`，与 `roleStepValue` 一致。
- focused：`@focused` 列表与 `data-css-focused` 的候选输出删除（§3.5）；默认仍跟随 neutral；`@custom focused`
  是唯一入口，目标为物理色板、`primary` 或 `neutral`。
- 默认不变（用户 2026-10-10 补充）：没有语句时 `ROLE_DEFAULTS` 原样生效，primary ink、neutral gray、focused 跟随
  neutral、success jade、warning amber、failure red、general blue；`themes/roles.ts` 的常量与 `themes/colors.ts`
  末尾的默认映射不改。语句只在写了时覆盖对应角色。

### 3.3 诊断

构建与编辑器共用同一来源，消息沿用 `@custom …` 前缀：名字不合法、重名、末段数字；目标缺步、是别名、是 `focused`
之外不允许的角色目标（`@custom primary "focused"` 之类，报"角色不能作目标"）；列表或多余参数。目标校验放在能看到解析后 `theme.colors` 的那一层（`resolveEntryConfig`，或与角色校验同处的
preset-standard 钩子），T1 采用 config 的纯 `resolveCustomTheme` 校验器，构建与 LSP 临时文档共用；
`EntryCustomBlock.alias` 与展开声明一起保存原文件及名字、目标范围，`EntryConfigError` 携带结构化诊断。
非角色名只被语句之前已形成的完整基础 12 阶色系占用，零散前置声明和后置逐步覆盖允许。
七角色绑定可重复，后声明者胜；focused 跟随 primary/neutral 的例外在它们重绑后仍有效。
模式始终覆盖基础值，同一模式内后声明者胜。

### 3.4 退路

按步写法是别名的展开形式，始终有效：`@custom { --color-office-900: var(--color-indigo-900); }`。
T1 的测试先证实这一层（DS00a），再在其上实现语句。

### 3.5 删除 `@focused` 列表

焦点色由站点决定，用户不能选（用户 2026-10-10 决定）。

- 列表指令减为六个：`primary neutral success warning failure general`。`@focused "…"` 由 `diagnoseEntry` 报
  `@focused: removed; the site binds focus once with @custom focused "<family>";`，构建拒绝，编辑器标红。
- `validateRolePalettes` 与 `roleBlocks` 不再为 focused 生成候选块；html 上的 `data-css-focused` 没有任何效果。
- `--color-focused-*` 变量、`focused-<step>` 写法与"默认跟随 neutral"不变；`COLOR_ROLES` 仍是七个。
- 无别名、无过渡期。替换表进升级指南：

| 删除 | 替代写法 |
| --- | --- |
| `@focused "lime,gray";` + html `data-css-focused="lime"` | `@custom focused "lime";` |
| 焦点跟随主色（原来靠 html 同时切 primary 与 focused） | `@custom focused "primary";` |
| `@focused "gray";` + html `data-css-focused="gray"` | `@custom focused "gray";`（neutral 为 gray 时也可直接删除，默认跟随 neutral） |

## 4. 三面不变量表（规范性）

| 项 | 工作台 | 分析页 | 正式报告 | 守门 |
| --- | --- | --- | --- | --- |
| 数据色：类别、顺序、发散 | 字典 | 字典 | 字典 | §7 纪律测试、浏览器一轮 |
| 状态色与状态文字 | 四个状态角色的三种形态 | 同 | 同 | 评审 |
| 数字：`font-variant-numeric:tabular-nums`、`text-align:end`、单位在表头 | 同 | 同 | 同 | 评审 |
| 负数写法、系列顺序、图例顺序 | 应用约定 | 同 | 同 | 应用的事，TeaCSS 只在文档里要求"三面同一个写法" |
| 模式 | 浅或深 | 浅或深 | 浅或深，同其它页面 | §7 浏览器一轮（两种模式） |
| 信号色 `primary` | 可操作、选中、当前 | 同 | 不出现 | §7 纪律测试 |
| 面的层级 | `neutral-150` 页面底、`neutral-100` 面板，无边框 | 同 | 一页一面 `neutral-100`，节与节用留白和 `divide-color:neutral-500` | 评审 |
| 密度 | `table` 32 行，局部 `compact` | 同 | `table` 32 行，不用 `compact` | §7 纪律测试 |
| 控件 | 全部 | 全部 | 无：`btn`、`input`、`select`、`tab`、`pagination`、`toolbar` 不出现 | §7 纪律测试 |
| 文字 | `label-2x` / `prose-2x` / `label-1x`，标题 `heading-5x` / `heading-3x` | 同 | 同其它页面；长文用现有的 `article-hans`；数据表在 prose 块外用 `table`；KPI `heading-6x tabular-nums` | 评审 |
| 图 | 图例可用 | 图例可用 | 每个系列直接标注在图上，图例可省 | 评审 |

## 5. 报告面规则

- R1 模式：与其它页面相同，不写 `data-css-appearance`，不加装饰器；下载或导出的报告另行设计，不在本规格内。
- R2 标记：不出现 `primary-*`、控件类、`compact`、`@dark`、`@light`，不出现色系名。
- R3 面：`bg-color:neutral-100 text-color:neutral-950`，`max-w:5c m-x:auto p:6`（768 像素），节间 `gap:6`，
  节与节之间 `border-u-width:1 border-color:neutral-500`。不用 `surface-*`、不用阴影。
- R4 状态：软标形态（`<state>-200` + `<state>-950`）加文字，与工作台同一组类。
- R5 图：每个系列在图上直接标注名字与值；图例若存在，顺序与字典顺序一致。
- R6 字体：与其它页面相同；长文用现有的 `article-hans`，不引入衬线。

## 6. Storybook

- `index.css` 加入示例字典，注释标明"教学示例，内容归应用"：

  ```css
  @custom office "indigo";
  @custom retail "teal";
  @custom residential "gold";
  @custom industrial "plum";
  @custom other "brown";
  @custom occupancy "sky";
  ```

  类别各用 900；顺序阶 `occupancy` 用 `300 500 700 800 900`；方向对 `@custom up "teal"; @custom down "plum";`
  只示范写法，站点自定，不借用状态角色。
- `concepts/density` 页：图表面板的 `CATEGORICAL`、`SEQUENTIAL`、`DIVERGING` 改为含义名；资产行加"类别"列，
  用 `status` 圆点承载类别色；面板文字改为"图表写字典，字典写色系"。页面其余部分不变。
- 共用数据：资产行、类别与出租率数据抽到 `stories/concepts/data/portfolio.ts`，两页同一个模块。
- 新增 `concepts/report` 页（story ID `concepts-report--report`，排在 `density` 之后）：一页报告，含标题、
  摘要段落（`article-hans`）、三个 KPI（`heading-6x tabular-nums`）、同一张资产表（`table`，类别圆点与状态软标）、
  一个按类别分组的条形图例与一个出租率顺序阶，全部按 §4、§5 书写。工具栏切换 primary 时报告页的数据色不变，模式随全局。页面本身无圆角；表与图的框遵守 v10 的三类（面 `rd:4x`）。
- 注册点同 density 页先例：`.storybook/preview.tsx` 排序、`navigation-baseline.json`、`navigation.ts`、
  `audit-story-learning.mjs`、`audit-story-structure.test.mjs` 计数、`index.css` 的 `@source` 排除。
- focused 迁移：`index.css` 的 `@focused` 列表改为 `@custom focused "primary";`，工具栏切换 primary 时焦点环跟着走；
  工具栏去掉 focused 全局；`stories/standard/bases/ThemeReference.tsx` 的 focused 说明改写为"站点一次绑定"。

## 7. 守门

**引擎测试**（T1）：

- config：语句被解析为 13 条按步声明；块形式与 `@custom theme` 的旧诊断不变；§3.3 的每种错误各有一条诊断；
  `@import` 中的语句注册，`@source` 匹配的 CSS 中的语句不注册。
- preset-standard：编译 `bg-color:office-300`，按需输出含 `--color-office-300` 与 `--color-indigo-300` 两条定义，
  深色模式表里 `--color-indigo-300` 为 indigo 的深色值；`text-color:office-000` 解析到 `var(--color-office-000)`；
  别名之后的按步覆盖与模式覆盖按后声明者胜；`@primary "office"` 抛出现有错误。
  角色：`@custom success "green";` 无列表时根块含 `--color-success-900:var(--color-green-900)`、无候选选择器，
  html 上的 `data-css-success="jade"` 不起作用；再加 `@success "jade"` 列表后 html 选 jade 的块叠在默认之上；
  `@custom focused "primary";` 后 `--color-focused-900:var(--color-primary-900)` 并随 html 切换 primary 而变；
  `@custom primary "focused"` 报"角色不能作目标"。无任何语句时，七个角色的默认映射与 0.7.2 逐字节相同
  （`--color-success-900:var(--color-jade-900)` 等），由现有基线夹具守住。
- language-service：别名注册后补全含 `office-900`；语句的语义着色与块形式同类。
- 删除：config 对 `@focused "lime"` 报已删除；preset-standard 的输出里不再出现 `html[data-css-focused…]` 块；
  `@custom focused "lime"` 固定、`"primary"` 跟随（角色四例）；postcss、rsbuild、language-service 测试中的
  `@focused` 用例改写为 `@custom focused`。

**纪律测试** `scripts/story-surface-discipline.test.mjs`，扫描 `stories/concepts/density/**/*.tsx` 与
`stories/concepts/report/**/*.tsx`（排除 `.test.`）：

- 两页：类名串中不出现 32 个色系名中的任何一个（`indigo-900`、`bg-color:teal-300` 之类）；允许七个角色名与字典含义名。
- 报告页另加：不出现 `primary-`、`btn`、`input`、`select`、`tab`、`pagination`、`toolbar`、`compact`、`@dark`、`@light`。
- 自检：给定样例串，断言允许项通过、禁止项各被报出一次。
- 字典（`index.css`）不扫描；它是色系名唯一允许出现的地方。

**浏览器一轮**，沿用 `check:browser` 的矩阵机制（v05 §6 先例）：

- 同一含义同一值：density 页与 report 页里带同一含义类（如 `office-900`）的元素，计算后的颜色相等；浅色与深色各一次。
- 字典翻转：深色模式下 `office-900` 的计算值等于 `--color-indigo-900` 的深色值。
- 焦点组合：v05 §6 用 `data-css-focused` 覆盖的 ink / lime 焦点环对比度组合，改由 `@custom focused "primary"` 的路由承载，
  html 切 primary，断言 `focused-900` 的计算值随之变化且两种模式下 ≥ 3:1。

## 8. 文档与 Skill

- README Presets 段：在"Primary creates emphasis…"之后加一段：别名语句一句、含义三类、三面不变量的一句话与链接；
  "seven roles … focused (follows neutral)"一句改为"six selectable roles plus focused, which the site binds once"。
  Standard README 的 `@focused` 示例同样改写。
- Skill `setup.md` CSS entry 段：列入语句；Global role palettes 段在"lists never change defaults"之后加
  "`@custom <role> "<family>";` sets the default"，并给单主题站点的写法（状态与焦点只写语句，不写列表，html 不带
  `data-css-<role>`）；`standard.md` Customization 段：别名语句的语法、展开、覆盖与"色系名只在字典里"。
- Skill `design.md` Color 段：加"含义三类"表与三面不变量表的精简版（模式、信号色、控件、密度、图四行）。
- Skill `patterns.md`：Table 段后加"Report"模式（§5 的 R3 至 R5 的标记样例）与不动产字典示例。
- Skill 主参考总量保持在 150,000 字节以内（现 113,357）。
- v0 契约在实现后记录：别名语句属于引擎行为；含义三类与报告面规则属于使用约定。
- 升级指南"下一版本"节：新增语句一条；`@focused` 列表删除与 §3.5 的替换表，标明破坏性。

## 9. 文件责任

| 区域 | 文件 |
| --- | --- |
| 语句 | `packages-engine/config/src/{parseEntry,entry-lists,customToTheme,diagnoseCustom,resolveEntryConfig,index}.ts`；目标校验按 §3.3 的决定落在 config 或 `packages-presets/preset-standard/src/role-palettes.ts` 同处；`packages-integrations/language-service/src/service.ts` |
| `@focused` 删除 | `packages-engine/config/src/{entry-lists,parseEntry}.ts`；`packages-presets/preset-standard/src/{role-palettes,preflights/theme}.ts`；`packages-presets/preset-standard/tests/{role-colors.test,theme-browser-roles,theme-browser-contrast}.ts`；`packages-presets/preset-official/tests/role-colors.test.ts`；`packages-integrations/{postcss,rsbuild,language-service}` 的测试；`packages-presets/preset-standard/README.md`；`.storybook/preview.tsx`；`stories/standard/bases/ThemeReference.tsx` |
| 字典与数据 | `index.css`；`stories/concepts/data/portfolio.ts` |
| density 页 | `stories/concepts/density/DensityPage.tsx` |
| report 页 | `stories/concepts/report/ReportPage.tsx`、`report.stories.tsx` 与 §6 的注册点 |
| 守门 | 引擎测试与各包现有测试文件同处；`scripts/story-surface-discipline.test.mjs`；`check:browser` 的新一轮 |
| 文档 | `README.md`；`skills/teacss/references/{setup,standard,design,patterns}.md`；`notes/guides/upgrading-to-0-7.md`；`notes/proposals/v00-teacss.md`（实现后） |

## 10. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| DS00a | 退路实测 | 按步 `var()` 字典编译通过，按需输出带两条定义，深色翻转；证据记入 §12 |
| DS00b | 语句 | §7 引擎测试三组全部通过；诊断逐条有用例 |
| DS00c | `@focused` 删除 | `@focused` 报已删除；输出无 `data-css-focused` 块；迁移后的测试与矩阵全绿；升级指南有替换表 |
| DS01 | 纪律测试 | 两页零违规；自检样例通过；对改造前的 density 页运行报出 17 个完整颜色类名 token、覆盖 8 个色系（预期失败） |
| DS02 | 同一含义同一值 | 浏览器一轮，两页、两种模式，计算颜色相等 |
| DS03 | 模式跟随全局 | 报告页在浅色与深色下各渲染一次，含义色随字典翻转，页面不写 `data-css-appearance` |
| DS04 | Storybook 目检 | density 页图表面板与资产表类别列、report 页整页；切换 primary 两页数据色不变 |
| DS05 | Skill | 预算测试与链接检查通过 |
| DS06 | 门禁 | `bun run verify` 退出码 0；`bun run check:browser` 三引擎通过 |

## 11. 开放问题

与提案相同，定稿后在此记录决定：

1. 已定（2026-10-10）：方向色不借用状态色，站点字典自定一对含义名；TeaCSS 不规定色系（M3）。
2. 已定（2026-10-10）：需要动作或判断的才是状态；空置、装修中、处置中是类别（M1、M2）。
3. 已定（2026-10-10）：字典放资管系统自己的仓库；Teasim 不引入字典，只守七个角色。
4. 已定（2026-10-10）：报告面不限制模式，与其它页面一样不单独处理模式与字体（§4、§5）；下载的报告另行设计，不在本规格内。
5. 版本：本规格含一条新语句和一处删除（`@focused` 列表），是破坏性变更。
6. 语句细节按建议书写，可改：关键字 `@custom`；别名之后允许按步与按模式覆盖单步，后声明者胜。
7. 已定（2026-10-10）：focused 只有一个值，由站点在 `@custom focused` 里选固定色板或跟随 `primary` / `neutral`；
   列表与 html 属性删除（§3.5）。

## 12. 完成状态

- 2026-10-10：草案。第二次修订：§3 从两种候选写法改为别名语句，按步写法降为退路与展开形式。
  引擎事实（从代码读出，未运行）：`@custom` 今天只有块形式，语句形式被扫描器忽略；`@custom` 的值透传进 `theme.colors`
  并原样输出；按需 preflight 顺着 `var()` 带出被引用变量；角色校验只接受内置色板；语言服务从 `theme.colors` 生成补全。
  第三次修订：`<name>` 可为角色。依据：角色在 `themes/colors.ts` 末尾以 `theme.colors` 色系的形式定义，
  默认步是 `var(--color-<default>-<step>)`，按步 `@custom` 已能覆盖；`preflights/theme.ts` 的 `roleBlocks` 只为列表候选
  生成 html 选择器。第四次修订：focused 单值，`@focused` 列表与 `data-css-focused` 删除（§3.5）。迁移面实测：
  `@focused` 在 20 个文件出现 29 次（入口、config 与 preset 测试、两份浏览器矩阵、Standard README、三个集成的测试、
  `ThemeReference`、Skill `setup.md` 与文档），`data-css-focused` 在 5 个文件。用户同日补充：四个状态角色与 focused 的默认值不变，语句只在写了时覆盖（§3.2）。
  同日开放问题 1 至 4 答复后转为 accepted：方向色归站点字典，报告面不单独处理模式与字体，R1 与 R6 相应改写，
  "报告只浅"的浏览器断言与装饰器删除。
  当时 T1 未执行；后续实施证据如下。

- 实施基线 `20e75920`：DS00a 退路实测通过；基线修复提交 `89bd0465`，完整 verify 12,146 测试通过。
- DS00b/DS00c：引擎迁移提交 `1704f669`，共享校验、源码范围、imports/source 边界与 focused 删除完成；
  9 个别名测试、2 个编辑器测试及角色/集成回归通过，完整 verify 12,157 测试通过。
- DS01：原 density 的 17 token / 8 色系预期失败已保留于[决策日志](../plans/data-semantics-decisions.tsv)；
  迁移后 density、report 与共用数据零违规，模板、数组、插值与正文自检通过。
- DS02/DS03：真实 density/report 生成物矩阵在 Chromium 153、Firefox 155、WebKit 26.6 通过；
  theme 49 路由、每引擎 3,748 断言，含两种模式同含义/目标值相等、primary 切换不改数据色与焦点 ≥3:1。
- DS04：开发与静态 Storybook 三引擎各通过 544 leaves / 7 deep checks，sections、polish、contextual 与 spacing consumers 通过。density/report 的浅深两种模式、1280/390 两种宽度共 16 个视图确认数据色不随 primary 改变，报告无控件；窄屏页面无整体横向溢出。
- DS05：Skill 预算与链接通过；主参考总量 115,664 字节，各主参考小于 18,000 字节。
- DS06：裸 `bun run verify` 12,161 测试 / 428 文件 / 零失败；裸 `bun run check:browser` 三引擎通过，含 theme 49 路由 / 3,748 断言与 Official 79 / 12,799。
- DS00a–DS06 已通过；命令报告、先失败后修复的实验及独立审查记录见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/data-semantics-across-surfaces.md)、[验证证据](../plans/data-semantics-evidence.json)与[决策日志](../plans/data-semantics-decisions.tsv)。版本保持 0.7.2，未发布；提交前裸 verify 重跑通过，[PR #851](https://github.com/teacss/teacss-ts/pull/851) 已合并到远端 master（`f105ee9a`），本地已同步。
