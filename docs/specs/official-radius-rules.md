---
source: v10-official-radius-rules
status: done
priority: P2
target-version: 0.8.0
---

# Official 圆角规范契约

来源：[提案 v10](../proposals/v10-official-radius-rules.md)，2026-10-09 确认。编写时基线 `bcd951ac`，
根版本 0.7.2。本规格补充 [dense layout 规格](dense-layout-profile.md) §6 的三类表，不改其刻度。

0.8.5 的 [Geist 材质表](geist-alignment.md#3-official-表面材质)为 `material-fullscreen` 明确定义 `rd:6x`。
这是 R1 的特定例外；本节保留 0.8.0 验收记录，其他组件与样本规则继续适用。

## 1. 规则

| # | 规则 | 守门 |
| --- | --- | --- |
| R1 | 控件 `rd:2x`、小件 `rd:1x`、面 `rd:4x`；胶囊 `rd:9999px`；正方形画圆 `rd:50%`；Official 源码与样本无 5x、6x | 源码：`dense-layout.test.ts` 圆角测试；样本：§5 纪律测试 |
| R2 | 内距 ≤ 8px 的紧贴两层：外 = 内 + 内距 + 边框；`tab-list` 为唯一例外 | 圆角测试中的配对断言 |
| R3 | 弹层内 32px 行为控件 4px；`tree-row` 为小件 | 圆角测试 |
| R4 | 标记写 `rd:Nx`；`$radius-*` 只在 CSS 模板 | §5 纪律测试 |
| R5 | 样本包裹组件的框用 Official 的面 | §5 纪律测试与评审 |

## 2. Official 源码改动

| 名字 | 现状 | 改为 | 依据 |
| --- | --- | --- | --- |
| `menu-action` | `rd:1x` | `rd:2x` | R3：`dropdown-panel` 8px 面、`p:1` 内距 |
| `listbox-option` | `rd:1x` | `rd:2x` | R3：`listbox` `p:1` |
| select 选项（`optionStyles`） | `rd:1x` | `rd:2x` | R3：picker 8px、`p:1` |
| `radio` | `rd:9999px`、`rd:9999px@::before` | `rd:50%`、`rd:50%@::before` | R1：正方形画圆 |
| `status` | `rd:9999px` | `rd:50%` | R1：2×2 圆点 |

计算后的形状不变（`radio`、`status` 是正方形），但 CSS 文本变化，列入 `tests/baseline.test.ts` 的 `changed`。

## 3. Storybook 外壳

| 文件 | 现状 | 改为 |
| --- | --- | --- |
| `packages-integrations/storybooks/src/Specimen.tsx` 卡片 | `rd:$radius-6x` | `rd:4x` |
| `packages-integrations/storybooks/src/CodePanel.tsx` 控件 | `rd:$radius-4x`（24px 控件用 8px） | `rd:2x` |
| `packages-integrations/storybooks/src/Specimen.tsx` 标签 | `rd:$radius-2x` | `rd:2x` |

## 4. 样本

- 框常量与内联框中的 `rd:6x`、`rd:$radius-6x`、`rd:$radius-5x` 改为 `rd:4x`，或在语义合适处直接用
  `surface-card` / `surface-panel`：`table`、`list`、`navbar`、`hero`（两处框）、`footer`、`frame`、`fab`、
  `indicator`、`dock`（两处）、`divider`、`carousel`、`card` 的 media 示例。`hero` 的两个 16px "art" 方块
  是插图占位，改为 `rd:4x`。`empty` 的 `empty-media` 40px 图标框是控件尺寸的面，改为 `rd:2x`。
- `listbox` 的 PANEL 改为 `dropdown-panel`；`menu` 的 PANEL 改为 `surface-panel p:1`：菜单也用作侧栏与水平导航，
  不总在弹层里，带阴影的 `dropdown-panel` 会把导航条画成浮层。两者都是 8px 面、4px 内距包 4px 行。
- 样本中的 `rd:$radius-Nx` 全部改为 `rd:Nx`。
- 不改：`rd:0` 的覆盖演示；`rd:9999px` 的胶囊（fab、classes 示例）；`stories/official/commons/reset.stories.tsx`
  的 `rd:100%` 改为 `rd:50%`（R1）。

## 5. 纪律测试

新增 `scripts/official-story-radius.test.mjs`，扫描 `stories/official/**/*.tsx` 与
`packages-integrations/storybooks/src/**/*.tsx`（排除 `.test.`、生成物，以及 `site/`、`standard/` 子目录
中的站点外观组件）：

- 允许的圆角 token：`rd:0`、`rd:1x`、`rd:2x`、`rd:3x`（仅 `tab-list` 相关样本）、`rd:4x`、`rd:50%`、
  `rd:9999px`、`rd:inherit`，以及带 `rd-<edge>:` 前缀的同一组值。
- 禁止：`rd:5x` 及以上、`rd:$radius-*`、`rd:100%`、`rd:[...]` 任意值。
- 自检：给定样例串，断言允许项通过、禁止项各被报出一次。

## 6. 文档与 Skill

- README 圆角段：加 R2 的同心公式与弹层行归控件；三类清单中把 menu、listbox 项移到控件类。
- Skill `standard.md:82`：tab 归控件（4px），小件列表去掉 tabs、menu 项。
- Skill `design.md:52`：画圆写 `rd:50%`；同心段补"弹层内的行用 4px"。
- v06 规格 §6 三类表：在小件行注明 menu 项、listbox 选项、select 选项已由 v10 改为控件类。
- 升级指南"下一版本"节：菜单、列表框、select 选项圆角从 3px 改为 4px；`radio`、`status` 写法改变、形状不变。

## 7. 验收矩阵

| ID | 场景 | 结果 |
| --- | --- | --- |
| RD01 | §2 五个名字 | 圆角测试断言新值；夹具清单一致 |
| RD02 | 同心配对 | `dropdown-panel`（8，p:1）↔ `menu-action`（4）、`listbox`↔`listbox-option`、`toolbar`（8，p:1）↔ 控件（4）、`tab-list`（6，p:0.5）↔ `tab`（4） |
| RD03 | 纪律测试 | 现有样本零违规；自检样例通过 |
| RD04 | Storybook 目检 | menu、listbox、table、list 页的框为 8px，菜单悬停角与面板角平行 |
| RD05 | 门禁 | `bun run verify` 退出码 0；`check:browser` 三引擎通过 |

## 8. 完成状态

- 2026-10-10：已实现，未发布，版本待定。`bun run verify` 通过（12,146 测试）；`bun run check:browser` 三引擎通过
  （79 路由、12,799 断言，与 v09 相同：圆角不进浏览器断言）。纪律测试 `scripts/official-story-radius.test.mjs`
  初次运行列出 45 处违规，全部清零。Storybook 实测：菜单面板 8px、内距 4px、行 4px；水平菜单无阴影。
- 偏差：`menu` 样本用 `surface-panel p:1` 而不是 `dropdown-panel`（见 §4），目检发现水平导航条被画成浮层后修正。
  纪律测试允许 `rd:3x` 仅在同一行出现 `tab-list` 时。样本中 32px 及以下的控件、芯片框用 `rd:2x`，
  带内距的框、视口、幻灯片与图片用 `rd:4x`，逐处分类而非统一替换。
