---
source-spec: geist-alignment
target-version: 0.8.5
status: planned (T0 done)
---

# Geist 对齐实施计划

计划日期：2026-10-19。行为依据为[规格](../specs/geist-alignment.md)（下称 spec），方向见[提案 v13](../proposals/v13-geist-alignment.md)。
所有者要求先完成规划、暂不实施；开工条件是 spec §10 的待定问题有答复、spec 转为 accepted。
全程在任务分支上进行，最后一次发布 0.8.5。

## 1. 规划时基线

- `master` 为 `43ff9b35`（0.8.4 之后，含 teacss-rs P7 挂钩）。spec §0 列出实测的名字与引用数。
- 受影响的守门测试：`packages-presets/preset-official/tests/baseline.test.ts`（shortcut 基线 fixture）、
  `dense-layout.test.ts`（圆角与密度）、`packages-engine/classes` 合并测试、`scripts/gen-vocab.test.mjs`（类名数与哈希）、
  `scripts/teacss-skill-references.test.mjs`（Skill 预算与示例）、`check-demo-classes`、story 纪律测试、
  `check:browser`（三引擎矩阵）。
- 生成物：`stories/standard/_vocab/*.generated*`、`stories/icons/rules.generated`、Skill 属性索引、`.storybook` 覆盖清单。

## 2. 任务

- [x] T0 答复待定问题（Q0–Q5 于 2026-10-19 答复；Q6 移到 T1 之后）
  - Acceptance：所有者答复 spec §10 Q0–Q5；spec 按答复改写并转为 `accepted`；本计划的名字随之定稿。
  - Verify：spec、本计划与提案三处名字一致。

- [ ] T1 原型：字体与度量（只读结论，代码丢弃）
  - Depends on：T0（Q6）
  - Acceptance：
    - 从 npm `geist`（发布满两周的版本）取可变 WOFF2 与 `OFL.txt`，核对授权为 SIL OFL 1.1、文件是否含拉丁基础与扩展两个子集；
      若只有全量文件，记录子集化的做法（`pyftsubset` 等）与产物大小。
    - 在 Vite、Astro、Rsbuild、Bun、PostCSS、CLI 六种宿主的示例里各放一个 `@font-face`，记录 `url()` 能否被解析和复制；
      据此确定 spec §5 的 `url()` 方案。
    - 测量 Geist Sans 与系统后备（SF、Segoe UI、Roboto、Arial）的度量差，得到后备 `@font-face` 的四个覆盖值。
    - 测量 Geist Mono 相对 Geist Sans 的 x 高，得到 `-mono` 的字号修正。
    - 渲染 `slashed-zero`、`tabular-nums` 样张，记录两种字体是否支持。
    - 带实测结果列出 Q6 的选项，请所有者决定；决定前 T3 不开始。
  - Verify：结论写入 spec §4.1 附表与 §5，并在本文 §4 记录。

- [ ] T2 Standard：圆角、根属性、字体栈
  - Depends on：T0
  - Acceptance：spec §1（`themes/radius.ts`）；spec §2 的 `@surface-hairline`、`@surface-layered` 条件与根属性解析
    （仿 `context.ts` 的 appearance 选择器）；spec §5 的字体栈（`typography.ts`、`reset.ts`）。拒绝测试覆盖未知属性值。
  - Verify：`bun test packages-presets/preset-standard`；`bun run build`。

- [ ] T3 Standard：自带字体
  - Depends on：T1、T2
  - Acceptance：WOFF2 与 `OFL.txt` 进入 `preset-standard` 的发布文件；preflight 按需输出 `@font-face`（spec §5）与后备度量；
    关闭方式按 T0 的 Q6 答复；`check-packaging` 的打包清单与体积预算更新；授权文件出现在包内。
  - Verify：`bun test packages-presets/preset-standard`；`bun run check:packaging`；六种宿主示例构建并加载字体（`check:examples`）。

- [ ] T4 Official：排版角色
  - Depends on：T0、T1（mono 修正值）
  - Acceptance：spec §4 的 54 个名字；删除与改名（含 `prose` → `article`）；32 个内部引用逐个改写
    （`badge`、`calendar-weekday`、`calendar-day`、`chat-header`、`chat-footer`、`dock-label`、`empty-description`、
    `empty-content`、`field-label`、`field-hint`、`field-legend`、`field-row`、`field-error`、`file-input`、`dropzone-content`、
    `join-text`、`list`、`listbox-option`、`listbox-empty`、`menu`、`menu-action`、`menu-label`、`menu-shortcut`、`meter-value`、
    `mockup-code-language`、`navbar-brand`、`popover-description`、`stat-title`、`tooltip-content`，及被删的三个用途类）；
    控件小屏 16px 按 Q5；`@teacss/classes` 合并组（spec §4.2）；旧名拒绝测试；baseline fixture 的 `changed` 清单。
  - Verify：`bun test packages-presets/preset-official packages-engine/classes`；`bun run gen:vocab`、`gen:merge-policy`。

- [ ] T5 Official：材质与表面迁移
  - Depends on：T2、T4
  - Acceptance：spec §3 六种 `material-*` 材质；12 个组件改用材质，逐个记录取值：`card`、`stat-group`、`timeline-box`、
    `calendar`、`dropzone` → surface；`toolbar`、`mockup-code` → sunken；`alert` → surface；`dropdown-panel`、`popover-content`
    → menu；`modal`、`sheet` → dialog；`tooltip-content` → tooltip；四个旧 `surface-*` 删除并有拒绝测试。
  - Verify：`bun test packages-presets/preset-official`；baseline fixture。

- [ ] T6 Official：按钮、动效、`site-cross`
  - Depends on：T4（`label-4x` 用于 `btn--large`）、T5
  - Acceptance：spec §6 九个按钮类与 `btn-spinner`；`primary` 按下台阶与各变体对比度实测后写回 spec；
    `navbar-brand`、`pagination-link` 改为颜色台阶；spec §7 的两处数值；spec §8 的 `site-cross`。
  - Verify：`bun test packages-presets/preset-official`；新增浏览器轮次（按钮宽度、对比度、强制对比边框、`site-cross` 位置）。

- [ ] T7 Storybook 与样本
  - Depends on：T4、T5、T6
  - Acceptance：40 个 story 文件中的旧排版名、旧 `surface-*`、手写按钮颜色全部改写；新增材质、排版角色、按钮变体、
    表面风格切换、`site-cross` 的 story；story 纪律测试与 learning 生成物更新。
  - Verify：`bun test stories scripts`；`check-demo-classes`；Storybook 开发与静态构建三引擎目检。

- [ ] T8 文档、Skill、合约
  - Depends on：T2–T7
  - Acceptance：spec §9 的全部文件；Skill 示例类名可被引擎识别，预算测试通过；升级指南"From 0.8.4"各小节齐全；
    v0 合约、v12 稳定级清单、`preset-standard`/`preset-official` README 更新；索引更新。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；Skill 链接检查。

- [ ] T9 门禁与发布
  - Depends on：T1–T8
  - Acceptance：`bun run verify`（裸命令）与 `bun run check:browser` 通过；按发布流程升到 0.8.5（26 个文件）、发布 npm 与
    Marketplace、写发布记录；通知 billgo-skills（版本号）、teacss-skills（Skill 同步）、teasim-astro（迁移）。
  - Verify：npm 与 Marketplace 线上核对；spec A1–A11 逐条记录结果。

T2 与 T4 改不同包，可并行；T3 依赖 T1 的原型结论；T5 依赖 T2 的根条件。

## 3. 风险

- 字体文件经各宿主的 `url()` 处理方式不同，可能需要按宿主分别处理，这是最大的未知数，所以 T1 先做原型。
- 发布包体积：两个可变 WOFF2 加子集约数百 KB，`check-packaging` 的体积预算要相应调整，安装体积变大。
- 默认观感变化（细边、字体、圆角）会影响所有使用方；视觉取值可在小版本调整（v12），但要在升级指南开头说明。
- 54 个排版名与 6 种材质会改变 `gen-vocab` 的类名数与哈希、Skill 体积，可能触及 170KB 预算。
- teasim 仓库在 0.8.5 发布前不能迁移；发布后 astro 与 react 同时有大量改写。
- `primary` 默认为 ink 时，`btn--primary` 与 `btn--minimal` 在深色模式下的区分度需要目检。

## 4. 执行记录

（尚未开始。）
