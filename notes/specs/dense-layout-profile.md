---
source: v06-enterprise-dense-layout-profile
status: done
priority: P1
target-version: 0.7.2
release: published 0.7.2
---

# 数据密集型界面的排版、间距与尺寸契约

来源：[提案 v06](../proposals/v06-enterprise-dense-layout-profile.md)，四项决定于 2026-10-09 确认。
本规格把提案写成可验证的契约。目标版本 0.7.2，与[用色规格](data-dense-color-profile.md)同版；
其中移除 `--scaling` 是破坏性变更，用户决定仍放在 0.7.2。`accepted` 表示契约已确认，不表示已实现。
编写时基线 `ca98a077`，根版本 0.7.1。

## 1. 目标与范围

给高信息密度的企业界面一套固定的排版、间距与尺寸规则：刻度不变，组合固定，节奏全部落在
4 像素网格上，密度靠显式档位切换，距离与形状各只有一个根旋钮，中文按默认处理。

包含：移除 `--scaling`、Standard 字体栈、排版用途表、间距与尺寸档位、Official 的表格默认值、
紧凑公共件与圆角配方、density 页、文档与 Skill。不包含：五张刻度的数值、断点、控件 32 / 36 两档、
密度属性或求解器、表格行为、其他组件的密度档。

## 2. 刻度与旋钮

### 2.1 刻度不变

字号、行高、字距、间距、圆角五张刻度的值不变（见 Skill 的 Values 表）。`heading-2x` 与
`heading-3x` 的行高继续由 `--spacing` 派生（4.5 与 5.5 个单位）。

### 2.2 移除 `--scaling`

| 项 | 现在 | 改为 |
| --- | --- | --- |
| `spacing.DEFAULT` | `calc(0.25rem * var(--scaling, 1))` | `0.25rem` |
| 整体缩放距离 | 根上 `$scaling:0.75` | 根上 `--spacing:0.1875rem`，或根字号，或浏览器缩放 |
| `$scaling:…` 类 | 改变所有默认距离 | 只是一个普通自定义属性，不再被任何默认值引用 |

同时移除：`packages-presets/preset-standard/tests/theme-browser-scaling.ts` 与 `theme-browser.ts`
中的 scaling 路由；`scripts/check-browser.mjs` 里 767/768、899/900 的往返轮次；
`scripts/check-official-browser.mjs` 与 Official 夹具里的 scaling 轮次；`spacing.test.ts`、
directives 与 rsbuild 测试里钉死的 `--spacing` 公式；ThemePreview 的 scaling 演示；README、Skill、
`notes/guides/maintaining.md` 的相关段落。[0.6.2 的 scaling 规格](v0.6.2.2-spacing-variables.md)
在索引中标为被本规格取代。

### 2.3 旋钮

| 旋钮 | 公开名 | 默认 | 作用 |
| --- | --- | --- | --- |
| 距离 | `--spacing` | `0.25rem` | 所有数值与命名距离、由距离派生的尺寸与两档标题行高 |
| 形状 | `--T-radius-factor` | `1` | 全部圆角 |

两者只在根上有效：派生变量在声明处求值，后代改变量不会重算继承值。圆角旋钮的输出名就是
`--T-radius-factor`：默认 `variablePrefix` 是 `T-`，只有配置了别的前缀才会改名。审查时发现
本规格起初误写为 `--radius-factor`（那个名字不被任何规则读取），已更正；不改名，避免破坏现有覆盖。

## 3. 排版契约

### 3.1 用途表

| 用途 | 写法 | 桌面（≥ sm） | 触屏 |
| --- | --- | --- | --- |
| 控件、列表项 | `label-2x`；控件在自身定义覆盖小屏字号 | 14 / 20 | 控件 16 / 24，角色本身仍为 14 / 20 |
| 表格 | `table`（`font-size:2x line-height:2x`） | 14 / 20 | 14 / 20 |
| 段落、描述 | `prose-2x` | 14 / 22 | 14 / 22 |
| 标签、说明、辅助数字、表头 | `label-1x` | 12 / 16 | 12 / 16 |
| 徽标、kbd | `label-1x` | 12 / 16 | 12 / 16 |
| 页标题 | `heading-5x font-weight:6x` | 20 / 28 | 同 |
| 面板标题 | `heading-3x font-weight:6x` | 16 / 24 | 同 |
| KPI 数值 | `heading-6x font-variant-numeric:tabular-nums` | 24 / 30 | 同 |
| 数字列 | `table-numeric`（表格已含 `tabular-nums`） | | |
| 单行截断 | `text-truncate`，容器 `min-w:0` | | |

密集界面的正文是 14 号字；12 号只用于标签、说明与徽标；16 号用于小屏控件；排版角色不带隐式断点。

### 3.2 中文

Standard 的字体栈首选 Geist，并在其后插入按真实本地字体度量生成的 fallback face。系统与中文回退顺序为：

```txt
sans  'Geist Sans', 'Geist Sans Fallback', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei',
      'Source Han Sans SC', 'Noto Sans CJK SC', ui-sans-serif, system-ui, sans-serif,
      'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'
mono  'Geist Mono', 'Geist Mono Fallback', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
      'Liberation Mono', 'Courier New', 'PingFang SC', 'Microsoft YaHei',
      'Noto Sans CJK SC', monospace
```

拉丁字形由 Geist 提供，汉字按平台落到 PingFang、YaHei 或 Noto；`article-hans` / `article-hant`
的栈不变。行高按中文选：表格与控件 14 / 20，段落 14 / 22，说明 12 / 16。字距不改：
Radix 的字距在 36 像素以下不到 0.4 像素，60 像素的 `9x` 也只有 1.5 像素。

`@lang-zh` 是精确匹配，`lang="zh-CN"` 不命中；本规格的中文规则不依赖语言条件。

## 4. 间距契约

基准单位 4 像素，写法用数值档；数值 `5` 是 20 像素，命名 `5x` 是 24 像素，本规格只用数值档。

| 用途 | 写法 | 像素 |
| --- | --- | --- |
| 面板内距 | `p:4` | 16 |
| 面板间距 | `gap:4` | 16 |
| 页面边距 | `p:6` | 24 |
| 单元格 | `p-y:1.5 p-x:3` | 6 / 12 |
| 行内有紧凑控件的单元格 | `p-y:1 p-x:3` | 4 / 12 |
| 工具栏 | `p:1 gap:2` | 4 / 8，含 32 控件共 40 高 |
| 表单：标签到控件 / 字段之间 | `gap:1` / `gap:3` | 4 / 12 |
| 按钮组 | `gap:2` | 8 |

透明度、边框与分割线沿用用色规格：分割线 `neutral-500` 固定 1 像素，不计入网格。

## 5. 尺寸契约

| 项 | 写法 | 像素 |
| --- | --- | --- |
| 控件默认 | Official 现状：`min-h:9 min-h:8@sm`、`p-y:1 p-x:3` | 36 触屏 / 32 桌面 |
| 控件紧凑 | 新增修饰符 `btn--compact`、`input--compact`、`input-shell--compact`、`select--compact`、`tab--compact`、`pagination-link--compact`：最小高 `6`、内距 `2` / `0`、14/20 文字 | 24 |
| 表格行 | Official `table` 改为 `line-height:2x`、`p-y:1.5`、`p-x:3` | 32，另加 1 像素底线 |
| 表头 | 同行高，`label-1x` 字重 `5x` | 32 |
| 徽标 | Official 现状 `h:5.5 h:4.5@sm` | 22 / 18 |
| 图标 | 控件内 `w:4`（`4.5` 触屏）、徽标内 `w:3`、独立工具图标 `w:5` | 16 / 12 / 20 |
| 复选框、单选 | `w:5 h:5` | 20 |
| 侧栏 / 收起 | `w:1c` / `w:14` | 256 / 56 |
| 筛选栏 | `w:2c` | 320 |
| 弹层 | `max-w:3c`、`4c`、`5c` | 448 / 672 / 768 |

紧凑修饰符叠在各自的基础类上使用（`btn btn--compact`）。14 / 20 文字加 1 像素边框共 22，被最小高
撑到 24；文字在所有宽度都是 14 / 20，所以触屏也是 24（提案开放问题 1，2026-10-09 在 767 实测）。
`input-shell--compact` 同时把 `input-affix` 的外拉边距从 12 改为 8，与紧凑内距对齐；它不用于
`input-shell--grid`（堆叠的附件自带内距）。

实现记录：shortcuts 层内的规则按类名字母序输出，不按 class 顺序。共用的 `control-compact` 能压过
`btn`，却会输给 `input`、`tab`、`pagination-link`；而且各基础类写几何用的属性不同（`min-block-size`、
`min-h`、`h`，逻辑与物理内距）。因此改为 Official 既有的 `<part>--<modifier>` 惯例：修饰符名总排在
基础类之后，且只覆盖该基础类设置的那几个属性。`dense-layout.test.ts` 在每个媒体分组里断言修饰符
规则晚于基础类规则。

## 6. 圆角契约

`--T-radius-factor` 默认 1，保留为消费端旋钮；Official 配方按三类选级：

| 类 | 级 | 像素 | 配方 |
| --- | --- | --- | --- |
| 控件 | `rd:2x` | 4 | `control-base`、`field-base`、`calendar-day`、`color-input`、`file-input`、`join` 的四个外角、`join-text`、`navbar-brand`、`otp-slot`、`pagination-link`、`select` 触发器、`tab`、`tooltip-content`、`list-row`、`list-media--icon`、`list-media--image` |
| 小件 | `rd:1x` | 3 | `badge`、`kbd`、`checkbox`、（`menu` 项、`listbox-option`、`select` 选项已由 [v10](official-radius-rules.md) 改为控件 `rd:2x`）、`tree-row`、`mockup-code-language`；`breadcrumb-link`、`skeleton` 已是 `1x` |
| 面 | `rd:4x` | 8 | `material-surface`、`collapse`（现 `5x`）、`tab-content`（现 `3x`）；`material-menu`、`popover-content`、`dropdown-panel`、`dock`、`chat-bubble` 已是 `4x` |

实施时以 `git grep -E '"rd(-[a-z]+)?:[0-9]x' packages-presets/preset-official/src` 的全部命中为准
（含 `rd-s`、`rd-e`、`rd-u`、`rd-n` 等边角写法），每一处归入上表三类之一。同心圆角按
"外半径 = 内半径 + 内距"：`tab-list` 内距 2、`tab` 4，所以 `tab-list` 取 `rd:3x`（6），是三类之外
唯一的例外；`color-input` 色块的 `rd:2x` 在控件内部，不另计。审查后由初稿的 `tab rd:1x`、
`tab-list rd:2x`（不同心）改为现值。

## 7. density 页

- 表格：`table` 的新默认（32 行），表头 `label-1x`，数字列 `table-numeric`；一行放 `btn btn--compact`
  并把该行单元格改为 `p-y:1`，证明 24 + 8 = 32。
- 工具栏：`p:1 gap:2`，默认控件与紧凑控件各一个。
- 中文样本：一段 `lang="zh-CN"` 的资产名、城市与说明文字，覆盖表格、徽标、说明三种字号。
- 圆角回到 Official 的级：控件 `rd:2x`、徽标 `rd:1x`、面板与浮层 `rd:4x`，不再手写 `1x`。
- 三引擎实测并记录：行高 33、表头 33、默认控件 32、紧凑控件 24、徽标 18、工具栏 40、
  面板圆角 8、控件圆角 4；页面里所有盒高减去边框后为 4 的倍数。

## 8. 文档与 Skill

- Skill `standard.md`：Values 表去掉 scaling 一句，写明 `--T-radius-factor` 是唯一的形状旋钮；
  新增 Density 小节：3.1 用途表、§4 间距表、§5 尺寸表、§6 三类圆角。
- Skill `design.md`：Typography 与 Layout 的例子按本规格（行 32、紧凑 24、面板 `rd:4x`）。
- Skill `setup.md`：删除 "Scale default spacing" 小节，改为一段"根上改 `--spacing`"。
- Skill `patterns.md`：表格例子用新默认；按钮配方加 compact 变体。
- Skill `upgrading.md` From 0.7.1：`--scaling` 移除与替代写法、表格默认行高、圆角配方、
  字体栈、紧凑修饰符。
- README、Standard README、Official README：同步。
- `notes/guides/maintaining.md`：去掉 scaling 路由与轮次的描述。
- v0 契约在 0.7.2 发布时重写"Default spacing chain"一节并记录新默认。

## 9. 文件责任

| 范围 | 入口 |
| --- | --- |
| scaling 移除 | `packages-presets/preset-standard/src/themes/spacing.ts`、`spacing.test.ts`、`tests/theme-browser-scaling.ts`（删除）、`tests/theme-browser.ts`、`scripts/check-browser.mjs`、`scripts/check-official-browser.mjs`、`packages-presets/preset-official/tests/{state-sizing-browser-fixture,geometry-browser,browser-styles}.ts`、`packages-integrations/directives/src/transform.test.ts`、`packages-integrations/rsbuild/src/index.test.ts`、`stories/standard/bases/ThemePreview.tsx` |
| 字体栈 | `packages-presets/preset-standard/src/themes/typography.ts`、`preflights/reset.ts` 的回退串 |
| Official | `src/components/table.ts`、`btn.ts`、`field.ts`、`select.ts`、`tabs.ts`、`pagination.ts`（紧凑修饰符）、§6 所列配方；`tests/dense-layout.test.ts`；钉住几何与圆角的既有测试 |
| Storybook | `stories/concepts/density/`、`rules.generated` 快照 |
| 文档与 Skill | §8 所列文件；`notes/specs/index.md` 标注 0.6.2 scaling 规格被取代 |

## 10. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. 移除 scaling | §2.2 全部文件 | Standard 与集成测试；`check:browser` 三引擎 | 0.7.2 |
| 2. 字体栈 | Standard 字体栈与 reset 回退 | Standard 测试；density 页中文样本 | 0.7.2 |
| 3. Official 几何 | `table` 默认、紧凑修饰符、圆角三类 | Official 测试；`check:official-browser` 三引擎 | 0.7.2 |
| 4. density 页 | §7 全部项并记录实测 | Storybook 审计；三引擎实测写回本规格 | 0.7.2 |
| 5. 文档与 Skill | §8 | Skill 测试与预算；链接检查 | 0.7.2 |
| 6. 契约 | v0 契约 | 随发布 | 0.7.2 |

全部步骤完成并通过针对性检查后，与用色规格一起升版 0.7.2；发布仍需用户另行明确要求。

## 11. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| L01 | 默认输出 | `--spacing:0.25rem`；输出里没有 `--scaling`；`$scaling:0.5` 只生成一个自定义属性，不改变任何距离 |
| L02 | 根上 `--spacing:0.1875rem` | 默认间距按 0.75 缩放；0.8.5 的排版角色行高不随 `--spacing` 改变 |
| L03 | 字体栈 | `sans` 与 `mono` 的计算值含 PingFang SC 与 Noto Sans CJK SC；`article-hans` 不变 |
| L04 | Official `table` | 单元格盒高 33（20 行高 + 12 内距 + 1 线）；水平内距 12 |
| L05 | 控件 | 默认 32（桌面）/ 36（767 以下）；紧凑修饰符 24；行内紧凑控件的行仍为 33 |
| L06 | 圆角 | 控件 4、小件 3、面 8；根上 `--T-radius-factor:0.5` 时分别为 2、1.5、4 |
| L07 | density 页三引擎 | §7 的全部实测值一致，盒高减边框为 4 的倍数；中文样本行高与拉丁行一致 |
| L08 | 文档 | §8 全部项有记录；Skill 预算内；链接检查通过；索引标注 0.6.2 scaling 规格被取代 |
| L09 | 门禁 | `bun run verify`、`check:browser`、`check:official-browser` 三引擎通过 |

## 12. 完成状态与开放事项

- 当前（2026-10-09）：步骤 1–5 已实现；步骤 6 的 v0 契约按惯例在 0.7.2 发布时记录。
  `bun run verify` 通过；`check:browser` 三引擎通过（theme 48 路由，移除了 24 个 scaling 路由）；
  `check:official-browser` 三引擎各 12,357 项通过，原先的 scaling 轮次改为直接改根 `--spacing`，
  覆盖不变。Chromium 153.0.8010.12、Firefox 155.0、WebKit 26.6。
- §7 三引擎实测（Chromium、Firefox、WebKit 一致，1280 宽，primary = lime）：

  | 项 | 实测 |
  | --- | --- |
  | 表格行 / 末行 / 表头 | 33 / 32（末行无底线）/ 33 |
  | 表头字 / 单元格字 / 单元格内距 | 12/20 / 14/20 / 6 · 12 |
  | 带紧凑按钮的选中行 | 33，单元格上下 4 |
  | 默认控件 / 紧凑控件 / 输入框 | 32 / 24 / 32 |
  | 徽标 / 工具栏 | 18 / 41（40 加 1 像素底线） |
  | 圆角：面板 / 控件 / 徽标 | 8 / 4 / 3 |
  | 中文行 | 与拉丁行同高；计算字体栈 Plex 之后为 PingFang SC |
  | 767 以下 | 默认控件 36，紧凑控件 24 |

  实测中发现并修正：并排面板被最高者拉伸后，面板内的网格行会跟着拉伸，按钮变成 72 像素。
  面板写 `d:grid alc:start` 即可，已写入 Skill 的 density 规则。
- 开放问题 1 已定：紧凑控件触屏也是 24。开放问题 2 未定：`heading-5x` 与 `heading-6x` 的
  26 与 30 行高在 density 页里只出现在面板标题之外，未观察到对齐问题，维持不改。
- 已知限制：表格单元格默认可换行，400 像素宽时长文本把行撑到 53；需要单行时加 `text-truncate`
  或 `white-space:nowrap`。
