---
source-spec: official-state-looks
target-version: 0.8.0
status: completed
---

# Official 状态外观实施计划

计划日期：2026-10-09。唯一行为依据为[规格](../specs/official-state-looks.md)（下称 spec）；
本文只记录执行顺序、依赖、检查和证据，不重复展开表与验收定义。

全程不执行发布，不改版本号；版本由用户决定后另行按发布流程走。

## 1. 规划时基线

- TeaCSS：`master` @ `2dc4e220`，工作区干净，根版本 0.7.2。
- 引擎能力已由 spec §2.4 的原型验证，不需要引擎改动。
- 受影响源码：`packages-presets/preset-official/src/commons/control.ts`、`commons/index.ts`、
  `components/modal.ts`、`sheet.ts`、`toast.ts`、`tooltip.ts`，以及 spec §3.1 列出的引用三个
  删除名的 `listbox.ts`、`pagination.ts`、`menu.ts`、`dock.ts`、`tabs.ts`、`select.ts`、
  `calendar.ts`、`color-input.ts`、`range.ts`、`file-input.ts`、`navbar.ts`；新增 `commons/look.ts`。
- 仓库内引用三个删除名的非源码位置：`tests/guardrails.test.ts`（两条规则）、`README.md` 的
  commons 清单、`stories/official/commons/control.stories.tsx`（三行样本）、
  `stories/official/components/btn.stories.tsx`（`press-scale` 场景）、
  `.storybook/acceptance.json`（12 条场景名）、`scripts/check-storybook-sections.mjs`（场景列表）、
  `stories/official/officialLearning.test.tsx:46`（场景键）、生成物 `rules.generated/*.json`
  与 `.storybook/coverage.generated.json`。`docs/specs/v03.4-*.md` 是历史契约，不改。
- 消费端（发布后迁移，不在本计划内改）：teasim/react 16 个文件引用三个删除名
  （Accordion、Button、NumberField 的 recipe 与多处 state-classes 测试），另有 61 处
  `@data-disabled`、47 处 `@data-starting-style`、56 处 `@data-ending-style`、28 处 `@data-pressed`
  可改为外观；teasim/astro 5 个文件引用三个删除名（`index.shortcuts.css` 2 处、toggle-group、
  fieldset 夹具、README），另有 21 处 `opacity:64`。

## 2. 任务

- [x] T0 冻结基线夹具
  - Depends on：无
  - Acceptance：spec §3.1 的 14 个组件与 §3.2 的 5 个修饰符在 `2dc4e220` 上的最小化 CSS 写入
    `packages-presets/preset-official/tests/fixtures/state-looks-baseline.json`，键为名字；
    夹具由脚本生成，脚本一并提交。
  - Verify：干净工作区上运行生成脚本两次，输出相同。
  - Scope：`tests/fixtures/`、生成脚本。

- [x] T1 新增四个外观与纪律测试
  - Depends on：T0
  - Acceptance：spec §2.1 四个外观注册；`official-look-discipline.test.mjs` 通过，且临时给任一外观
    加 `@hover` 时失败（S05）；`index.test.ts` 的"每个 shortcut 注册一次"仍通过。
  - Verify：`bun test packages-presets/preset-official scripts/official-look-discipline.test.mjs`
  - Scope：`commons/look.ts`、`commons/index.ts`、`scripts/official-look-discipline.test.mjs`。

- [x] T2 删除三个名字，重组五个修饰符，等价快照通过
  - Depends on：T1
  - Acceptance：三个名字不在 `shortcuts` 中（S05）；14 个组件改用私有数组、5 个修饰符按 spec §3.2
    改写；`state-looks.test.ts` 对夹具逐名相同（S02），外观与三个组合的断言通过（S01、S03、S04）；
    `guardrails.test.ts` 两条规则按 spec §4 改写后通过。
  - Verify：`bun test packages-presets/preset-official`
  - Scope：spec §3 列出的源码文件、新测试文件、`guardrails.test.ts`。
  - Checkpoint：任一名字不等价则停下核对改写，不改夹具。私有数组直接展开进组件体与原先嵌套
    注册 shortcut 的输出是否一致，由此处第一次判定。

- [x] T3 浏览器矩阵零改动通过
  - Depends on：T2
  - Acceptance：`check:browser` 与 `check:official-browser` 三引擎通过，期望值与夹具文件零 diff（S06）。
  - Verify：各包 `bun run build` 之后运行两条命令，结果写入本文 §4。
  - Scope：无源码改动；仅运行。

- [x] T4 Storybook 样本、场景与生成物
  - Depends on：T2
  - Acceptance：`control.stories.tsx` 三行旧样本改为四行外观样本；`btn.stories.tsx` 场景改为替代写法、
    场景键改为 `look-pressed`；`acceptance.json`、`check-storybook-sections.mjs`、
    `officialLearning.test.tsx` 同步；`rules.generated` 与 `coverage.generated.json` 重新生成；
    `bun run build` 后预览目检；`check-demo-classes` 与 `audit-story-learning.mjs` 通过。
  - Verify：`bun run verify` 中的 `check-demo-classes`；`storybook-verify` 预览目检。
  - Scope：上列 stories、脚本、JSON。

- [x] T5 README、Skill 与升级指南
  - Depends on：T2
  - Acceptance：preset README commons 清单更新；`presets.md` Official 节有外观段落，`syntax.md` 链接到它；
    `upgrading-to-0-7.md` 新增版本节含 spec §3.1 替代表；`teacss-skill-references.test.mjs` 预算通过（S07）。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；`gen-skill --check`。
  - Scope：`packages-presets/preset-official/README.md`、`skills/teacss/references/presets.md`、
    `syntax.md`、`docs/guides/upgrading-to-0-7.md`。

- [x] T6 全量门禁与状态更新
  - Depends on：T3、T4、T5
  - Acceptance：`bun run verify` 退出码 0，从日志末尾确认（S08）；spec §7 与本文 §4 记录实测；
    提案 Status、`docs/specs/index.md`、`docs/plans/index.md` 状态更新。
  - Verify：`bun run verify`（裸命令，不经管道）。
  - Scope：文档状态行。

T3、T4、T5 互不依赖，可并行；T4 与 T5 改不同文件。

## 3. 风险

- 夹具若在改动后被"修正"以通过，等价就失去了证明；T2 的 checkpoint 禁止改夹具。
- 私有数组直接展开与嵌套注册 shortcut 可能走不同的合并排序路径；原型只验证了后者。
  T2 的夹具会暴露差异，届时按差异决定是调整 token 顺序还是改为注册一个内部名字。
- Storybook 用 `@teacss/preset-official` 的 dist 编译类名；改源码后不 `bun run build`
  会让新外观在预览里什么都不输出。
- 场景键 `press-scale` 散在四处（acceptance、sections 脚本、learning 测试、生成物），漏一处
  verify 在 `check-demo-classes` 或 `bun test` 阶段失败。
- Skill 的 `standard.md` 已接近单文件上限（17,650 / 18,000），外观说明只写进 `presets.md`。

## 4. 执行记录

2026-10-09：

- T0：夹具扩为全部 421 个 shortcut，生成脚本 `tests/fixtures/generate-shortcut-baseline.ts`，连续两次输出相同。
- T1：`commons/look.ts`；`scripts/official-look-discipline.test.mjs`（含拒绝样例）。
- T2：`state-looks.test.ts` 5 项通过，418 个存活名字与夹具逐字节相同；guardrails 两条规则改写为针对体本身。
- T3：`bun run check:browser` 三引擎通过，期望值零改动。
- T4：新增 `stories/official/commons/look.stories.tsx`、navigation baseline 条目、`rules.generated/commons-look.json`；
  Official 页数 70→71 的三处计数同步。`acceptance.json` 是浏览器证据文件，由 Storybook 浏览器运行重新生成，未手改。
- T5：README commons 清单、Skill `presets.md#state-looks` 与 `syntax.md` 链接、升级指南"下一版本"节。
- T6：`bun run verify` 退出码 0（12,135 测试）。
