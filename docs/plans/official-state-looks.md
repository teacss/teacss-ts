---
source-spec: official-state-looks
target-version: 待定
status: planned
---

# Official 状态外观实施计划

计划日期：2026-10-09。唯一行为依据为[规格](../specs/official-state-looks.md)（下称 spec）；
本文只记录执行顺序、依赖、检查和证据，不重复展开表与验收定义。

全程不执行发布，不改版本号；版本由用户决定后另行按发布流程走。

## 1. 规划时基线

- TeaCSS：`master` @ `2dc4e220`，工作区干净，根版本 0.7.2。
- 引擎能力已由 spec §2.4 的原型验证，不需要引擎改动。
- 受影响源码：`packages-presets/preset-official/src/commons/control.ts`、
  `components/modal.ts`、`sheet.ts`、`toast.ts`、`tooltip.ts`；新增 `commons/look.ts`
  并在 `commons/index.ts` 中排在 `control.ts` 之前。
- 既有引用点：`stories/official/commons/control.stories.tsx`（control-disabled、field-disabled、
  press-scale 三行样本）、`stories/official/components/btn.stories.tsx`、`modal.stories.tsx`；
  `.storybook/acceptance.json` 与 `coverage.generated.json` 含 `press-scale` 场景，
  后者是生成物。
- 消费端（发布后迁移，不在本计划内改）：teasim/react 61 处 `@data-disabled`、47 处
  `@data-starting-style`、56 处 `@data-ending-style`、28 处 `@data-pressed`；
  teasim/astro 21 处 `opacity:64`、37 处 `@aria-disabled`、20 处 `@starting`。

## 2. 任务

- [ ] T0 冻结基线夹具
  - Depends on：无
  - Acceptance：spec §3 八个名字在 `2dc4e220` 上的最小化 CSS 写入
    `packages-presets/preset-official/tests/fixtures/state-looks-baseline.json`，
    键为名字，值为 CSS 字符串；夹具由脚本生成，脚本一并提交。
  - Verify：`git stash` 为空的工作区上运行生成脚本两次，输出相同。
  - Scope：`tests/fixtures/`、`scripts/` 或 `tests/` 下的生成脚本。

- [ ] T1 新增四个外观与纪律测试
  - Depends on：T0
  - Acceptance：spec §2.1 四个外观注册；`official-look-discipline.test.mjs` 通过，
    且临时给任一外观加 `@hover` 时失败（spec S05）；`index.test.ts` 的"每个 shortcut 注册一次"仍通过。
  - Verify：`bun test packages-presets/preset-official scripts/official-look-discipline.test.mjs`
  - Scope：`commons/look.ts`、`commons/index.ts`、`scripts/official-look-discipline.test.mjs`。

- [ ] T2 重组八个名字，等价快照通过
  - Depends on：T1
  - Acceptance：spec §3 逐行改写；`state-looks.test.ts` 对夹具逐名相同（S02），
    外观与三个组合的断言通过（S01、S03、S04）。
  - Verify：`bun test packages-presets/preset-official/tests/state-looks.test.ts`
  - Scope：`control.ts`、`modal.ts`、`sheet.ts`、`toast.ts`、`tooltip.ts`、新测试文件。
  - Checkpoint：任一名字不等价则停下核对 spec §3 的改写，不调整夹具来通过。

- [ ] T3 浏览器矩阵零改动通过
  - Depends on：T2
  - Acceptance：`check:browser` 与 `check:official-browser` 三引擎通过，期望值与夹具文件
    零 diff（S06）。
  - Verify：在各包 `bun run build` 之后运行两条命令，结果写入本文 §4。
  - Scope：无源码改动；仅运行。

- [ ] T4 Storybook 样本与登记
  - Depends on：T2
  - Acceptance：`control.stories.tsx` 增加四行外观样本；`bun run build` 后 Storybook
    预览中样本渲染正确；`check-demo-classes` 与 `scripts/audit-story-learning.mjs` 通过；
    重新生成 `coverage.generated.json`。
  - Verify：`bun run verify` 中的 `check-demo-classes`；`storybook-verify` 预览目检四行。
  - Scope：`stories/official/commons/control.stories.tsx`、生成的 coverage 文件、
    必要时 `scripts/audit-story-learning.mjs` 的登记表。

- [ ] T5 Skill 与升级指南
  - Depends on：T2
  - Acceptance：`presets.md` Official 节有外观段落，`syntax.md` 链接到它；
    `upgrading-to-0-7.md` 新增版本节；`teacss-skill-references.test.mjs` 预算断言通过（S07）。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；`gen-skill --check`。
  - Scope：`skills/teacss/references/presets.md`、`syntax.md`、`docs/guides/upgrading-to-0-7.md`。

- [ ] T6 全量门禁与状态更新
  - Depends on：T3、T4、T5
  - Acceptance：`bun run verify` 退出码 0，从日志末尾确认（S08）；spec §7 与本文 §4
    记录实测与版本；提案 Status 更新；`docs/specs/index.md`、`docs/plans/index.md` 状态更新。
  - Verify：`bun run verify`（裸命令，不经管道）。
  - Scope：文档状态行。

T3、T4、T5 互不依赖，可并行；T4 与 T5 改不同文件。

## 3. 风险

- 快照夹具若在重组后被"修正"以通过，等价就失去了证明；T2 的 checkpoint 禁止改夹具。
- Storybook 用 `@teacss/preset-official` 的 dist 编译类名；改源码后不 `bun run build`
  会让新外观在预览里什么都不输出。
- `stories/official` 的样本登记有审计脚本（`audit-story-learning.mjs`），新增行若未登记，
  verify 会在 `check-demo-classes` 阶段失败而不是在测试阶段。
- Skill 的 `standard.md` 已接近单文件上限（17,650 / 18,000），外观说明只写进 `presets.md`。

## 4. 执行记录

待填写：各任务完成时的命令、退出码、浏览器引擎版本与 Storybook 目检结论。
