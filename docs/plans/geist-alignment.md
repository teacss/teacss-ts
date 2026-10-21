---
source-spec: geist-alignment
target-version: 0.8.5
status: done
---

# Geist 对齐实施计划

计划日期：2026-10-19。行为依据为[规格](../specs/geist-alignment.md)（下称 spec），方向见[提案 v13](../proposals/v13-geist-alignment.md)。
所有者已答复 Q0–Q6，并于 2026-10-19 确认加载态 DOM 与全部主色板的对比度要求，授权完成实施、验证、提交和推送。
全程在任务分支上进行；0.8.5 的外部发布与通知单独记录。

## 1. 规划时基线

- `master` 为 `43ff9b35`（0.8.4 之后，含 teacss-rs P7 挂钩）。spec §0 列出实测的名字与引用数。
- 受影响的守门测试：`packages-presets/preset-official/tests/baseline.test.ts`（shortcut 基线 fixture）、
  `dense-layout.test.ts`（圆角与密度）、`packages-engine/classes` 合并测试、`scripts/gen-vocab.test.mjs`（类名数与哈希）、
  `scripts/teacss-skill-references.test.mjs`（Skill 预算与示例）、`check-demo-classes`、story 纪律测试、
  `check:browser`（三引擎矩阵）。
- 生成物：`stories/standard/_vocab/*.generated*`、`stories/icons/rules.generated`、Skill 属性索引、`.storybook` 覆盖清单。

## 2. 任务

- [x] T0 答复待定问题（Q0–Q6 于 2026-10-19 答复）
  - Acceptance：所有者答复 spec §10 Q0–Q6；spec 按答复改写并转为 `accepted`；本计划的名字随之定稿。
  - Verify：spec、本计划与提案三处名字一致。

- [x] T1 原型：字体与度量（只读结论，代码丢弃）
  - Depends on：T0
  - Acceptance：
    - 从 npm `geist`（发布满两周的版本）取可变 WOFF2 与 `OFL.txt`，核对授权为 SIL OFL 1.1、文件是否含拉丁基础与扩展两个子集；
      若只有全量文件，记录子集化的做法（`pyftsubset` 等）与产物大小。
    - 在 Vite、Astro、Rsbuild、Bun、PostCSS、CLI 六种宿主的示例里各放一个 `@font-face`，记录 `url()` 能否被解析和复制；
      据此确定 spec §5 的 `url()` 方案（实现细节，不需再请示）。
    - 测量 Geist Sans 与系统后备（SF、Segoe UI、Roboto、Arial）的度量差，得到后备 `@font-face` 的四个覆盖值。
    - 测量 Geist Mono 相对 Geist Sans 的 x 高，得到 `-mono` 的字号修正。
    - 渲染 `slashed-zero`、`tabular-nums` 样张，记录两种字体是否支持。
  - Verify：结论写入 spec §4.1 附表与 §5，并在本文 §4 记录。

- [x] T2 Standard：圆角、根属性、字体栈
  - Depends on：T0
  - Acceptance：spec §1（`themes/radius.ts`）；spec §2 的 `@surface-hairline`、`@surface-layered` 条件与根属性解析
    （仿 `context.ts` 的 appearance 选择器）；spec §5 的字体栈（`typography.ts`、`reset.ts`）。拒绝测试覆盖未知属性值。
  - Verify：`bun test packages-presets/preset-standard`；`bun run build`。

- [x] T3 Standard：自带字体
  - Depends on：T1、T2
  - Acceptance：WOFF2 与 `OFL.txt` 进入 `preset-standard` 的发布文件；preflight 按需输出 `@font-face`（spec §5）与后备度量，不提供关闭开关；`check-packaging` 的打包清单与体积预算更新；授权文件出现在包内。
  - Verify：`bun test packages-presets/preset-standard`；`bun run check:packaging`；六种宿主示例构建并加载字体（`check:examples`）。

- [x] T4 Official：排版角色
  - Depends on：T0、T1（mono 修正值）
  - Acceptance：spec §4 的 54 个名字；删除与改名（含 `prose` → `article`）；32 个内部引用逐个改写
    （`badge`、`calendar-weekday`、`calendar-day`、`chat-header`、`chat-footer`、`dock-label`、`empty-description`、
    `empty-content`、`field-label`、`field-hint`、`field-legend`、`field-row`、`field-error`、`file-input`、`dropzone-content`、
    `join-text`、`list`、`listbox-option`、`listbox-empty`、`menu`、`menu-action`、`menu-label`、`menu-shortcut`、`meter-value`、
    `mockup-code-language`、`navbar-brand`、`popover-description`、`stat-title`、`tooltip-content`，及被删的三个用途类）；
    控件小屏 16px 按 Q5；`@teacss/classes` 合并组（spec §4.2）；旧名拒绝测试；baseline fixture 的 `changed` 清单。
  - Verify：`bun test packages-presets/preset-official packages-engine/classes`；`bun run gen:vocab`、`gen:merge-policy`。

- [x] T5 Official：材质与表面迁移
  - Depends on：T2、T4
  - Acceptance：spec §3 六种 `material-*` 材质；13 个组件改用材质，逐个记录取值：`card`、`stat-group`、`timeline-box`、
    `calendar`、`dropzone` → surface；`toolbar`、`mockup-code` → sunken；`alert` → surface；`dropdown-panel`、`popover-content`
    → menu；`modal`、`sheet` → dialog；`tooltip-content` → tooltip；四个旧 `surface-*` 删除并有拒绝测试。
  - Verify：`bun test packages-presets/preset-official`；baseline fixture。

- [x] T6 Official：按钮、动效、`site-cross`
  - Depends on：T4（`label-4x` 用于 `btn--large`）、T5
  - Acceptance：spec §6 九个按钮类与 `btn-spinner`；`primary` 按下台阶与各变体对比度实测后写回 spec；
    `navbar-brand`、`pagination-link` 改为颜色台阶；spec §7 的两处数值；spec §8 的 `site-cross`。
  - Verify：`bun test packages-presets/preset-official`；新增浏览器轮次（按钮宽度、对比度、强制对比边框、`site-cross` 位置）。

- [x] T7 Storybook 与样本
  - Depends on：T4、T5、T6
  - Acceptance：40 个 story 文件中的旧排版名、旧 `surface-*`、手写按钮颜色全部改写；新增材质、排版角色、按钮变体、
    表面风格切换、`site-cross` 的 story；story 纪律测试与 learning 生成物更新。
  - Verify：`bun test stories scripts`；`check-demo-classes`；Storybook 开发与静态构建三引擎目检。

- [x] T8 文档、Skill、合约
  - Depends on：T2–T7
  - Acceptance：spec §9 的全部文件；Skill 示例类名可被引擎识别，预算测试通过；升级指南"From 0.8.4"各小节齐全；
    v0 合约、v12 稳定级清单、`preset-standard`/`preset-official` README 更新；索引更新。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；Skill 链接检查。

- [x] T9a 本轮门禁与提交
  - Depends on：T1–T8
  - Acceptance：`bun run verify`（裸命令）与 `bun run check:browser` 通过；版本元数据准备为 0.8.5，
    完成开发与静态 Storybook 检查、独立审阅、提交并推送 master。
  - Verify：spec A1–A11 逐条记录结果，核对远端提交。

- [x] T9b 外部发布与通知（见下方记录）
  - Depends on：T9a 与单独的外部发布授权
  - Acceptance：发布 npm 与 Marketplace、写发布记录；通知 billgo-skills（版本号）、teacss-skills（Skill 同步）、teasim-astro（迁移）。
  - Verify：npm 与 Marketplace 线上核对，记录实际通知结果。

T2 与 T4 改不同包，可并行；T3 依赖 T1 的原型结论；T5 依赖 T2 的根条件。

## 3. 风险

- 字体文件经各宿主的 `url()` 处理方式不同，可能需要按宿主分别处理，这是最大的未知数，所以 T1 先做原型。
- 发布包体积：两个可变 WOFF2 加子集约数百 KB，`check-packaging` 的体积预算要相应调整，安装体积变大。
- 默认观感变化（细边、字体、圆角）会影响所有使用方；视觉取值可在小版本调整（v12），但要在升级指南开头说明。
- 54 个排版名与 6 种材质会改变 `gen-vocab` 的类名数与哈希、Skill 体积，可能触及 170KB 预算。
- teasim 仓库在 0.8.5 发布前不能迁移；发布后 astro 与 react 同时有大量改写。
- `primary` 默认为 ink 时，`btn--primary` 与 `btn--minimal` 在深色模式下的区分度需要目检。

## 4. 执行记录

- 2026-10-19 开工基线为 `02efdf0f`。`bun run verify` 通过，12,634 tests，0 fail。日志 `.cache/geist-alignment/baseline-verify.log`。
- T1 字体度量与六宿主独立验收已完成；根工作树整合后另跑完整门禁，不能用字体测量替代宿主验收。详见[字体证据](geist-font-evidence.md)。
- [决策记录](geist-alignment-decisions.tsv)记录每个实施单元、验证与取舍。

## 5. 本轮验收与分工

完成条件为 A1–A11 逐条可观察验证，所有旧名的实际调用迁移完毕，现有有效回归保持通过。
字体必须有六宿主真实构建及浏览器加载证据，界面必须在 Chromium、Firefox、WebKit 以及开发和静态 Storybook 上验收。

- 阻塞项先处理。字体资源交付和度量先原型，基线先运行；已明确的颜色、DOM 决定不再重开。
- 并行只跨独立边界。字体度量、字体方案与 Standard 条件可独立探索，所有写入代理使用独立 worktree。
- 共用状态由单一负责人整合。Official 源码、Classes 与迁移清单作为一个迁移单元，生成物统一在整合后生成。
- 按可验证单元推进。每个单元先聚焦检查，后续不得依赖已知失败行为；完整门禁与浏览器负载错开运行。
- 发布准备可检查，外部发布不在本轮已授权的提交推送范围内。T9 的发布与通知保持单列，不能以本地通过代替线上验收。

## 6. 验收证据清单

| 条目 | 检查边界 | 当前状态 |
| --- | --- | --- |
| A1–A2 | Standard 直接规则断言，根属性/独立条件轴/重复与矛盾条件的浏览器计算样式 | 已整合；7,877 个 Standard 测试通过；三引擎各 12 条新增路由、4,824 个断言通过 |
| A3 | 六材质 × 两表面 × 明暗模式，强制颜色与几何 | 完整三引擎矩阵通过；WebKit 不模拟 forced-colors，Chromium/Firefox 已覆盖 |
| A4–A5 | 54 个角色、strong、mono、Classes 合并、旧名拒绝和完整调用迁移 | 已整合；原 baseline fixture 保持不变，以显式迁移清单和新断言覆盖 |
| A6 | 字体来源/子集/度量/打包，六宿主实际字体请求，stdout 可移植性 | 根工作树六宿主及内嵌 Core 共 21 个组合通过；0.8.5 tarball 四字体与 OFL 摘要匹配 |
| A7 | 现行默认值与示例字体迁移；历史迁移对照保留 | 迁移及 Skill 链接、预算与示例检查通过 |
| A8 | 所有内置主色板两模式，正常/hover/active 对比度与 loading 宽度、禁用、焦点 | 完整三引擎各 32 色板 / 2,008 样本、最低 4.637397:1；即时焦点回归通过 |
| A9–A10 | 动效时长与位移、按下无缩放、site-cross 几何和线色 | 单元与完整三引擎矩阵通过 |
| A11 | 完整 verify、三浏览器、六宿主、Storybook 开发/静态、Skill 链接与例子 | 三引擎、六宿主与开发/静态 Storybook 验收通过；完整 verify 结果见最终证据 |

修改前 `bun run check:browser` 已通过。原有 Firefox calculated steps 支持差异仍按既有记录报告，不修改语法有效性或测试门槛。
基线日志在 `.cache/geist-alignment/baseline-browser.log`，报告副本在 `.cache/geist-alignment/baseline-reports/`。

## 7. 最终交付

实现范围已完成。A1–A11 的命令、浏览器版本、对比度、字体资源和 Storybook 源码指纹见
[最终证据](geist-alignment-evidence.json)。完整 Storybook 验收保存在 [acceptance.json](../../.storybook/acceptance.json)。

- `bun run check:browser`：Chromium / Firefox 各 87 条 Official 路由、17,449 个断言；WebKit 87 条路由、17,443 个断言。
  三引擎各 32 套色板、2,008 个对比度样本，最低 4.637397:1。原 authored easing 每引擎 336 个断言保持通过。
- Storybook 开发与静态两种环境：每个引擎各 544 页、829 个场景、10 项深入检查；上下文、分区、界面细节、导航与 spacing consumers 均通过。
- 原生 Chrome 200% 检查加载/大按钮、RTL 逻辑边、参考搜索和深色标题；结束后恢复 100%。
- 保存 30 张明暗模式截图，并目检三引擎代表样本；真实网格单元格线色问题已修复并加入回归。
- [独立审阅](geist-alignment-review.md)记录两位审阅者的原始意见、修复与最终聚焦复查；没有未解决的实现缺陷。
- `bun run verify`、`bun run check:generated` 及 Skill 链接检查结果在最终证据中记录。

保留的限制：WebKit 不支持 forced-colors 模拟；既有 Firefox calculated steps 钳制差异不改变合法语法。
本轮准备 0.8.5 版本元数据并提交推送。

发布记录（T9b）：0.8.5 从 `786b4d40` 发布。npm 的 20 个包于 2026-10-19 11:39–14:58 UTC 分两次发出
（首次运行在中途停止，其余由所有者手动补发），线上 `dist.integrity` 与
`.cache/releases/0.8.5-786b4d400cf6-D0pFJq/release.json` 全部一致，`latest` 为 0.8.5；
Marketplace 上 `yiqilaitech.teacss` 为 0.8.5。2026-10-21 已通知 billgo-skills（版本号，由其同步 teacss-skills）与 teasim astro 会话（迁移对照）。
