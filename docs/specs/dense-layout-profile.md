---
source: v06-enterprise-dense-layout-profile
status: accepted
priority: P1
target-version: 0.7.2
release: withheld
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
`docs/guides/maintaining.md` 的相关段落。[0.6.2 的 scaling 规格](v0.6.2.2-spacing-variables.md)
在索引中标为被本规格取代。

### 2.3 旋钮

| 旋钮 | 公开名 | 默认 | 作用 |
| --- | --- | --- | --- |
| 距离 | `--spacing` | `0.25rem` | 所有数值与命名距离、由距离派生的尺寸与两档标题行高 |
| 形状 | `--radius-factor` | `1` | 全部圆角 |

两者只在根上有效：派生变量在声明处求值，后代改变量不会重算继承值。Skill 里写成
`--T-radius-factor` 的公开名改为 `--radius-factor`（`T-` 是内部前缀，输出时已重写）。

## 3. 排版契约

### 3.1 用途表

| 用途 | 写法 | 桌面（≥ sm） | 触屏 |
| --- | --- | --- | --- |
| 控件、列表项 | `text-control` | 14 / 20 | 16 / 24 |
| 表格 | `table`（`font-size:2x line-height:2x`） | 14 / 20 | 14 / 20 |
| 段落、描述 | `text-body` | 14 / 24 | 16 / 26 |
| 标签、说明、辅助数字、表头 | `text-caption` | 12 / 20 | 12 / 20 |
| 徽标、kbd | `text-dense` | 12 / 16 | 14 / 20 |
| 页标题 | `heading-5x font-weight:6x` | 20 / 26 | 同 |
| 面板标题 | `heading-3x font-weight:6x` | 16 / 22 | 同 |
| KPI 数值 | `heading-6x font-variant-numeric:tabular-nums` | 24 / 30 | 同 |
| 数字列 | `table-numeric`（表格已含 `tabular-nums`） | | |
| 单行截断 | `text-truncate`，容器 `min-w:0` | | |

密集界面的正文是 14 号字；12 号只用于标签、说明与徽标；16 号只在触屏控件与段落里出现。

### 3.2 中文

Standard 的字体栈改为：

```txt
sans  'IBM Plex Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei',
      'Source Han Sans SC', 'Noto Sans CJK SC', ui-sans-serif, system-ui, sans-serif,
      'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'
mono  'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
      'Liberation Mono', 'Courier New', 'PingFang SC', 'Microsoft YaHei',
      'Noto Sans CJK SC', monospace
```

拉丁字形仍由 Plex 提供，汉字按平台落到 PingFang、YaHei 或 Noto；`prose-hans` / `prose-hant`
的栈不变。行高按中文选：表格与控件 14 / 20，段落 14 / 24，说明 12 / 20。字距不改：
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
| 控件紧凑 | 新增公共件 `control-compact`：`min-h:6 p-x:2 p-y:0` | 24 |
| 表格行 | Official `table` 改为 `line-height:2x`、`p-y:1.5`、`p-x:3` | 32，另加 1 像素底线 |
| 表头 | 同行高，`text-caption` 字重 `5x` | 32 |
| 徽标 | Official 现状 `h:5.5 h:4.5@sm` | 22 / 18 |
| 图标 | 控件内 `w:4`（`4.5` 触屏）、徽标内 `w:3`、独立工具图标 `w:5` | 16 / 12 / 20 |
| 复选框、单选 | `w:5 h:5` | 20 |
| 侧栏 / 收起 | `w:1c` / `w:14` | 256 / 56 |
| 筛选栏 | `w:2c` | 320 |
| 弹层 | `max-w:3c`、`4c`、`5c` | 448 / 672 / 768 |

`control-compact` 叠在 `btn`、`input`、`select` 触发器、`tab`、`pagination-link` 上使用，
`text-control` 的 14 / 20 加 1 像素边框共 22，被 `min-h:6` 撑到 24。触屏也是 24（提案开放问题 1）。

实现注意：`btn` 与 `field-base` 自己写了 `min-block-size:9 min-block-size:8@sm` 与 `p-block:1`，
`control-compact` 的 `min-h:6`、`p-y:0` 与它们是同属性不同值，在普通 class 串里谁生效取决于
生成 CSS 的顺序，不取决于 class 顺序。实施时先验证输出顺序；若不能稳定压过，`control-compact`
改写为同名逻辑属性加 `!`，或改为 Official 修饰符并在 `cn` 合并策略里登记。

## 6. 圆角契约

`--radius-factor` 默认 1，保留为消费端旋钮；Official 配方按三类选级：

| 类 | 级 | 像素 | 配方 |
| --- | --- | --- | --- |
| 控件 | `rd:2x` | 4 | `control-base`、`field-base`、`calendar-day`、`color-input`、`file-input`、`join-text`、`navbar-brand`、`otp-slot`、`pagination-link`、`select` 触发器、`tab-list`、`tooltip-content`、`list-row`、`list-media--icon`、`list-media--image` |
| 小件 | `rd:1x` | 3 | `badge`、`kbd`、`checkbox`、`menu` 项、`listbox-option`、`select` 选项、`tab`、`tree-row`、`mockup-code-language`；`breadcrumb-link`、`skeleton` 已是 `1x` |
| 面 | `rd:4x` | 8 | `surface-card`（现 `6x`）、`surface-panel`（现 `5x`）、`collapse`（现 `5x`）、`tab-content`（现 `3x`）；`surface-popup`、`popover-content`、`dropdown-panel`、`dock`、`chat-bubble` 已是 `4x` |

实施时以 `git grep '"rd:[0-9]x"' packages-presets/preset-official/src` 的全部命中为准，
每一处归入上表三类之一；同心圆角按"外半径 = 内半径 + 内距"校核 `tab-list` 与 `tab`。

## 7. density 页

- 表格：`table` 的新默认（32 行），表头 `text-caption`，数字列 `table-numeric`；一行放 `btn control-compact`
  并把该行单元格改为 `p-y:1`，证明 24 + 8 = 32。
- 工具栏：`p:1 gap:2`，默认控件与紧凑控件各一个。
- 中文样本：一段 `lang="zh-CN"` 的资产名、城市与说明文字，覆盖表格、徽标、说明三种字号。
- 圆角回到 Official 的级：控件 `rd:2x`、徽标 `rd:1x`、面板与浮层 `rd:4x`，不再手写 `1x`。
- 三引擎实测并记录：行高 33、表头 33、默认控件 32、紧凑控件 24、徽标 18、工具栏 40、
  面板圆角 8、控件圆角 4；页面里所有盒高减去边框后为 4 的倍数。

## 8. 文档与 Skill

- Skill `standard.md`：Values 表去掉 scaling 一句，`--T-radius-factor` 改为 `--radius-factor`；
  新增 Density 小节：3.1 用途表、§4 间距表、§5 尺寸表、§6 三类圆角。
- Skill `design.md`：Typography 与 Layout 的例子按本规格（行 32、紧凑 24、面板 `rd:4x`）。
- Skill `setup.md`：删除 "Scale default spacing" 小节，改为一段"根上改 `--spacing`"。
- Skill `patterns.md`：表格例子用新默认；按钮配方加 compact 变体。
- Skill `upgrading.md` From 0.7.1：`--scaling` 移除与替代写法、表格默认行高、圆角配方、
  字体栈、`control-compact`。
- README、Standard README、Official README：同步。
- `docs/guides/maintaining.md`：去掉 scaling 路由与轮次的描述。
- v0 契约在 0.7.2 发布时重写"Default spacing chain"一节并记录新默认。

## 9. 文件责任

| 范围 | 入口 |
| --- | --- |
| scaling 移除 | `packages-presets/preset-standard/src/themes/spacing.ts`、`spacing.test.ts`、`tests/theme-browser-scaling.ts`（删除）、`tests/theme-browser.ts`、`scripts/check-browser.mjs`、`scripts/check-official-browser.mjs`、`packages-presets/preset-official/tests/{state-sizing-browser-fixture,geometry-browser,browser-styles}.ts`、`packages-integrations/directives/src/transform.test.ts`、`packages-integrations/rsbuild/src/index.test.ts`、`stories/standard/bases/ThemePreview.tsx` |
| 字体栈 | `packages-presets/preset-standard/src/themes/typography.ts`、`preflights/reset.ts` 的回退串 |
| Official | `src/components/table.ts`、`src/commons/control.ts`（`control-compact`）、§6 所列配方；`tests/guardrails.test.ts` 等钉住几何与圆角的测试 |
| Storybook | `stories/concepts/density/`、`rules.generated` 快照 |
| 文档与 Skill | §8 所列文件；`docs/specs/index.md` 标注 0.6.2 scaling 规格被取代 |

## 10. 实施顺序

| 步骤 | 交付 | 验证出口 | 发布 |
| --- | --- | --- | --- |
| 1. 移除 scaling | §2.2 全部文件 | Standard 与集成测试；`check:browser` 三引擎 | 0.7.2 |
| 2. 字体栈 | Standard 字体栈与 reset 回退 | Standard 测试；density 页中文样本 | 0.7.2 |
| 3. Official 几何 | `table` 默认、`control-compact`、圆角三类 | Official 测试；`check:official-browser` 三引擎 | 0.7.2 |
| 4. density 页 | §7 全部项并记录实测 | Storybook 审计；三引擎实测写回本规格 | 0.7.2 |
| 5. 文档与 Skill | §8 | Skill 测试与预算；链接检查 | 0.7.2 |
| 6. 契约 | v0 契约 | 随发布 | 0.7.2 |

全部步骤完成并通过针对性检查后，与用色规格一起升版 0.7.2；发布仍需用户另行明确要求。

## 11. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| L01 | 默认输出 | `--spacing:0.25rem`；输出里没有 `--scaling`；`$scaling:0.5` 只生成一个自定义属性，不改变任何距离 |
| L02 | 根上 `--spacing:0.1875rem` | 所有默认距离按 0.75 缩放，`heading-2x/3x` 行高跟随 |
| L03 | 字体栈 | `sans` 与 `mono` 的计算值含 PingFang SC 与 Noto Sans CJK SC；`prose-hans` 不变 |
| L04 | Official `table` | 单元格盒高 33（20 行高 + 12 内距 + 1 线）；水平内距 12 |
| L05 | 控件 | 默认 32（桌面）/ 36（767 以下）；`control-compact` 24；行内紧凑控件的行仍为 33 |
| L06 | 圆角 | 控件 4、小件 3、面 8；`--radius-factor:0.5` 时分别为 2、1.5、4 |
| L07 | density 页三引擎 | §7 的全部实测值一致，盒高减边框为 4 的倍数；中文样本行高与拉丁行一致 |
| L08 | 文档 | §8 全部项有记录；Skill 预算内；链接检查通过；索引标注 0.6.2 scaling 规格被取代 |
| L09 | 门禁 | `bun run verify`、`check:browser`、`check:official-browser` 三引擎通过 |

## 12. 完成状态与开放事项

- 当前：规格已接受，未实施。
- 由实测定稿：§7 的数值；提案开放问题 1（触屏下的紧凑控件）与 2（标题行高与网格）。
