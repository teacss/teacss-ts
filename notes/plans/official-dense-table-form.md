---
source-spec: official-dense-table-form
target-version: 0.8.0
status: completed
---

# Official 密集表格与表单实施计划

计划日期：2026-10-09。唯一行为依据为[规格](../specs/official-dense-table-form.md)（下称 spec）。
在 v07、v08（`2a0576a3`）之后执行；全程不发布、不改版本号。

## 1. 规划时基线

- TeaCSS：`master` @ `2a0576a3`，根版本 0.7.2，`compact` 上下文与外观规则已在。
- 原型已验证：表格行高（33 / 25 / 29）、横排表单对齐、排序外观旋转、六种阴影变体在两种模式下的
  边缘对比（spec §3.1）。原型脚本不入库，数值已写进 spec。
- 受影响源码：`components/table.ts`、`commons/control.ts`（`compact`）、`components/modal.ts`、
  `sheet.ts`、`dropdown.ts`、`popover.ts`、`tooltip.ts`、`components/field.ts`；
  W2b 则加 `packages-presets/preset-standard/src/rules/shadows.ts`、`themes/shadow.ts`、`themes/modes.ts`、
  preflight。
- 既有测试会受影响：`dense-layout.test.ts`（表格内距断言）、`sheet-parts.test.ts`、`overlay-content.test.ts`
  （popover 几何快照）、`tests/baseline.test.ts` 清单、`check-official-browser.mjs` 密度轮。

## 2. 任务

- [x] T0 清单与夹具
  - Depends on：无
  - Acceptance：`baseline.test.ts` 的 `changed` 与 `added` 按 spec §6 更新；夹具不重新生成。
  - Verify：`bun test packages-presets/preset-official/tests/baseline.test.ts`（先失败，列出预期名字）。

- [x] T1 行随密度（W1）
  - Depends on：T0
  - Acceptance：`table` 读变量，`compact` 设变量；`dense-layout.test.ts` 的表格断言改为检查变量；
    density 页表格改 `compact`，行内按钮单元格 `p-y:0`。
  - Verify：`bun test packages-presets/preset-official stories/concepts`。
  - Scope：`table.ts`、`control.ts`、`dense-layout.test.ts`、`DensityPage.tsx` 及其测试。

- [x] T2 浮层 surface（W2）
  - Depends on：T0
  - Acceptance：五个名字按 spec §2 改写；相关几何快照测试只在阴影处更新；Storybook 样本不改写法。
  - Verify：`bun test packages-presets/preset-official`。
  - Scope：`modal.ts`、`sheet.ts`、`dropdown.ts`、`popover.ts`、`tooltip.ts`、受影响测试。

- [x] T2b 深色模式阴影（W2b，待决定后执行或标 skip）
  - Depends on：用户决定；T2
  - Acceptance：Standard `shadow:*` 走 `--shadow-<key>` 预设变量，深色覆盖；浅色生成值不变；
    深色 `shadow:4x` 边缘对比 ≥ 1.2（spec §3.2）。
  - Verify：Standard 规则测试；T5 的 surfaces 轮。
  - Scope：`preset-standard` 的 shadows 规则、shadow 与 modes 主题、preflight 与其测试。

- [x] T3 横排表单（W3）
  - Depends on：T0
  - Acceptance：`field-group--inline` 注册并通过修饰符纪律；`field` 页新增样本（含 `compact` 内与 RTL）。
  - Verify：`bun test packages-presets/preset-official stories/official`。
  - Scope：`field.ts`、`field.stories.tsx`、场景键。

- [x] T4 表头排序（W4）
  - Depends on：T0
  - Acceptance：`table-sort` 与两个外观注册；`official-look-names.mjs` 登记；`table` 页新增排序表头样本，
    用 `aria-sort` 驱动；README 与 Skill 写明选中行与可编辑单元格的写法。
  - Verify：`bun test packages-presets/preset-official stories/official scripts/official-look-discipline.test.mjs`。
  - Scope：`table.ts`、`table.stories.tsx`、`official-look-names.mjs`。

- [x] T5 浏览器矩阵
  - Depends on：T1、T2、T3、T4（T2b 若做）
  - Acceptance：密度轮加表格四场景；新增 surfaces 轮（阴影边缘对比）与横排表单对齐；三引擎通过。
  - Verify：各包 `bun run build` 后 `bun run check:browser`。
  - Scope：`check-official-browser.mjs`、`tests/density-browser.ts`、新增 `tests/surfaces-browser.ts`。

- [x] T6 README、Skill、升级指南、生成物
  - Depends on：T1 至 T4
  - Acceptance：spec §7；Skill 预算测试；`gen-skill --check`；`rules.generated` 与 coverage 重新生成。
  - Verify：`bun run verify` 的相应阶段。

- [x] T7 全量门禁与状态
  - Depends on：T5、T6
  - Acceptance：`bun run verify` 退出码 0（从日志确认）；spec §9、本文 §4、提案 Status、三个索引更新。
  - Verify：`bun run verify`（裸命令）。

T1 至 T4 互不依赖，分别改不同组件文件，可并行；都改 `baseline.test.ts` 的清单，由 T0 一次写齐。

## 3. 风险

- 浮层加阴影后 `overlay-content.test.ts` 的 popover 快照会变，只接受阴影相关的差异。
- `d:contents` 让 `field` 失去盒子：`field` 上的 `gap:2` 失效，提示与控件的间距改由网格行距承担；
  若使用方在 `field` 上写了背景或边框，横排下不再渲染，升级指南写明。
- 表格 `compact` 把表头也压到 25px，`table--pin-rows` 的 sticky 偏移不受影响（`i-t:0`），但使用方若
  写死了表头高度要同步。
- W2b 改 Standard 的阴影输出方式，影响所有 `shadow:*` 使用方的生成 CSS 文本（值不变）；Standard
  的快照测试要大面积更新，故单独成任务并先决定。

## 4. 执行记录

2026-10-09，顺序执行，未并行委派。

- T0：`baseline.test.ts` 的 `changed` 加 `table`、`compact`、`dropdown-panel`、`dropdown-content`、`popover-content`、
  `tooltip-content`（`modal`、`sheet` 已在 v08 清单），以及 W2b 影响的 `skeleton`、`surface-popup`、`surface-overlay`；
  `added` 加四个新名字。
- T1：`table` 读 `--teacss-official-row-p-block`，`compact` 设 2px；density 页表格按钮单元格 `p-y:0`。
- T2：五个浮层按 spec §2；`commons-v061.test.ts` 的 modal 片段改为 `surface-overlay`；radii 测试改为穿过 surface 取圆角。
- T2b：`shadows.ts` 外阴影包 `--shadow-ambient`；`theme-variables.ts` 支持 `modes.<mode>.preflightBase`；
  `modes.ts` 深色设 12% 白；shadows 与 shadow-themes 测试的 25 处字面值改为带 ambient 的写法；
  theme preflight 新增一条模式级变量测试。
- T3：`field-group--inline`；`field` 页新增样本。
- T4：`table-sort` 与两个外观；`table` 页新增 `compact · table-sort` 样本；`official-look-names.mjs` 登记。
- T5：`density-browser.ts` 加表格与横排表单，`surfaces-browser.ts` 新增，`check-official-browser.mjs` 加
  `checkSurfaces` 与表格、表单断言。第一次运行发现夹具把 `table-row` 放在 `<table>` 上导致没有行线，
  修正夹具后三引擎通过。
- T6：README（表格、surface、表单段与目录）、Skill（`presets.md`、`standard.md`）、升级指南 v09 段；
  Official 与 Standard 的生成规则、vocab 重新生成。
- T7：`bun run verify` 退出码 0（12,143 测试）；`bun run check:browser` 退出码 0。
