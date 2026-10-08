---
source-spec: standard-alignment-shorthands
target-version: 0.7.0
status: planned
release: withheld
---

# Standard Alignment 缩写与 0.7.0 实施计划

计划日期：2026-10-08。唯一行为依据为已接受的
[实施规格](../specs/standard-alignment-shorthands.md)（下称 spec）；本文只记录执行顺序、
依赖、检查和证据，不重复九项映射、合并契约或验收定义。0.7.0 目前只有这一份已接受规格；
后续新增的 0.7.0 需求另写规格，并另行追加计划或修订本文。

全程不执行发布：不运行非 dry-run 的 `bun run release`、npm / Bun publish、Marketplace
上传，不建 tag / GitHub Release，不改 dist-tag（spec §7）。

## 1. 规划时基线

- TeaCSS：`master` @ `a759f4b0`，工作区干净，根版本 `0.6.9`。spec 写于 `6ae54635`，
  其后的 `a759f4b0`（box-shadow none）不涉及 Alignment。
- 旧前缀 `(justify|align|place)-(content|items|self):` 在 TeaCSS 中约 1666 处：
  `stories/official` 70 个文件、`packages-presets/preset-official` 40、`stories/standard` 41、
  `packages-integrations/storybooks` 15、`skills/teacss` 13，其余散布于 concepts、
  examples、core、classes、编辑器工具与 `.storybook/`。这个数字含 CSS 属性、story ID 和
  历史证据，实际要迁移的范围由 T0 分类后确定。
- 九个新前缀与现有 Standard / Official matcher 无冲突（已检查规则源码）。
- 按 `${property}:` 拼装 token 的路径至少有 `AlignmentsDemo.tsx`、
  `_learning/contextual.tsx`、`_vocab/formatCss.ts` 以及 storybooks 中的
  `StandardGeneratedSections.tsx`、`cssWideKeywords.ts`、`StoryLink.tsx`，需逐一判断用途。
- `makeGlobalRules(names, …)` 默认用 `names[0]` 作为 CSS 属性；改为缩写时必须传
  `{ property }`，`makeGlobalValueRule` 的 property 参数已是显式值。
- 配套仓库（`/Users/billgo/Codehub/teasim/`）：

  | 仓库 | HEAD / 分支 | TeaCSS 依赖 | 旧 token |
  | --- | --- | --- | --- |
  | `astro`（Astrosim / Aster） | `d2c2b784` `master`（规划时的 `docs/release-notes-shortcuts` 已合入），工作区干净 | 0.6.9 | 114 文件 / 229 处 |
  | `react` | `20a558c` `master` | 0.6.9（部分 0.6.4） | 93 / 172 |
  | `website` | `4a28e98` `master` | 0.6.6 | 15 / 48 |
  | `brands` | `7c3d3fa` `master` | — | 1 / 19 |
  | `aider` | `02f1c27` `master` | — | 0 |

## 2. 任务

### T0：清点与分类

- [ ] 在当前 HEAD 列出全部旧 token 命中，按 utility 输入 / CSS 属性与 CSSOM / story ID 与
  页面 key / W3C 链接 / 冻结历史证据（`docs/knowledge/`、历史 merge 基线、已发布记录）分类。
- [ ] 同样清点 §4 确认的四个配套仓库，记录每个仓库的实施 HEAD；
  `astro` 基于 `master` 在独立 worktree 中迁移，不改动其未提交工作。
- [ ] 列出 spec §8 的七个生成命令各自读取哪些源，作为后续重建顺序依据。

依赖：无。验证：`git grep -nE '(justify|align|place)-(content|items|self):'`，
清单保存为本计划附录或实施记录；spec §8 第 1 步出口。

### T1：规则、合并与直接测试（A01–A05）

- [ ] 先在 `alignments.test.ts` 和 `tests/rule-cascade.test.ts` 写九个新前缀的直接
  `assertRule` / `assertMatched` 正向用例与旧前缀拒绝用例，覆盖普通值、五个全局值、任意值、
  变量、important 和条件；确认测试先失败。
- [ ] 改 `preset-standard/src/rules/alignments.ts`：九组规则使用新前缀并显式传 `property`，
  保留现有 place → content 单属性的注册顺序和 `flexboxAlignMap` / `flexboxPlaceMap`。
  常量导出名不变。
- [ ] 改 `src/merge-policy.ts`：新键绑定完整 CSS atom（如 `ali: ["align-items"]`），
  不能保留 `sameAtom`；place 三项保持双 atom。运行 `gen:merge` 重建 Classes 策略与 manifest。
- [ ] 补齐 spec §4 的 `cn` / `recipe` 断言（三组、反向、important、条件、未知旧字符串边界）；
  历史 merge 基线保持原样，比较时用仅测试用的映射。
- [ ] 重建 engine / preset dist，避免后续子进程测试读到旧产物。

依赖：T0。验证：`bun test packages-presets/preset-standard`、
`bun test packages-engine/classes`、`bun run gen:merge --check`。
**检查点**：T1 合入并通过后，T2–T5 才开始；若 important / 条件顺序或 place 级联出现差异，
先修正 T1，不在下游绕开。

### T2：Official、Core 与集成消费（A04、A06）

- [ ] 迁移 `preset-official/src/` commons / components 中展开的 Standard utility 及测试期望；
  Official 自身结构类名不变。
- [ ] 迁移 core、directives、runtime、CLI、adapter 的 `@apply`、safelist、shortcut、
  分组和扫描样例；`examples/` 四个示例、基准与浏览器 fixture 的源码与期望输出。
- [ ] 不在 Core 添加 Alignment 专用分支。

依赖：T1。验证：`bun test packages-presets/preset-official`、相关包测试、
`bun run check:examples`、`bun run check:packaging`。

### T3：词汇、语法与编辑器工具（A07、A08）

- [ ] `stories/standard/_vocab/categories.ts` 中 `property` / 页面 key 保持完整属性名，
  `prefixes` 改为新前缀；运行 `gen:vocab`、`gen:syntax`。
- [ ] autocomplete、language-service、language-server、VS Code、inspector 的候选与测试
  改为新前缀，hover / inspection 显示完整 CSS；旧前缀不作为候选。
- [ ] 更新 `scripts/preset-autocomplete.test.mjs`、`vocab-merge-audit.test.mjs`、
  `gen-vocab.test.mjs` 的期望。

依赖：T1。T3 独占 `_vocab/` 与生成表；T4 在 T3 合入后再运行 learning / coverage 生成。
验证：上述脚本测试、编辑器包测试、`gen:vocab --check`、`gen:syntax --check`。

### T4：Storybook 页面、外壳与浏览器验收（A09、A10）

- [ ] 迁移 `stories/` 全目录（Official、Standard、concepts、icons）、`.storybook/`、
  `packages-integrations/storybooks/src/` 的实际类名，包括 `specimen-code.ts` 的分类正则
  与 code serializer 的布局剥离逻辑。
- [ ] 逐个处理 §1 列出的 `${property}:` 拼装路径，改用显式前缀来源；九个页面展示
  `ali → align-items` 说明，story ID 不变。
- [ ] `w3cPropertyCoverage.data.ts` 的语法示例与说明改为新前缀，链接与分类保留。
- [ ] 运行 `gen:learning`、`gen:storybook-icons`、`gen:storybook-coverage`；
  更新 `.storybook/acceptance.json` 及 `scripts/storybook-manager.test.mjs` 中属于 utility 的项。
- [ ] 按 [gallery guide](../guides/storybook-gallery.md) 做开发 / 静态检查：九个页面及受影响
  外壳的 Try it、示例、Token reference、生成 CSS、computed style、Copy、Reset、Share；
  旧 story URL 可打开。运行 `rules-browser.ts` 等既有 fixture，在 Chromium / Firefox / WebKit
  中检查 flex / grid、RTL、竖排与条件状态。

依赖：T1、T3。验证：Storybook 构建、`scripts/audit-story-learning.mjs`、
`bun run check:generated`、浏览器证据与源码哈希对应。

### T5：文档、Skill 与升级说明（A08）

- [ ] 更新 README、相关包 README、使用指南；新增 0.6 → 0.7 升级说明（九项映射、
  未发布状态），并在发布 Skill 的升级指南中给出自包含映射。
- [ ] 更新 `skills/teacss/` 正文与属性参考，运行 `gen:skill`。主参考有 100,000 字节上限且
  已接近满额，新增内容需等量精简。
- [ ] v0 契约保持 0.6.9 已发布事实，不写入 0.7.0 行为。

依赖：T1（可与 T4 并行，文件不重叠）。验证：`gen:skill --check`、
`scripts/teacss-skill-references.test.mjs`、文档链接与索引检查。

### T6：配套仓库迁移（A11，源码部分）

- [ ] `react`、`website`、`brands`：由本会话迁移直接类名、recipe、模板、生成资料、文档与测试。
- [ ] `astro`：启动独立会话（工作目录 `astro`，使用 `teasim-astro` skill，基于 `master` 的隔离
  worktree）自行迁移；本会话核对其结果，见 §4 第 2 项。
- [ ] 先用本地 TeaCSS 构建（既有本地消费方式）运行各仓库自身检查，确认没有残留的旧前缀。

依赖：T1、T2（需要新规则和 Official 输出）；可与 T3–T5 并行。最终 0.7.0 消费验收在 T7。
验证：各仓库 `verify` / `audit` 脚本及旧 token 扫描。

### T7：升版 0.7.0 与本地候选（A12）

- [ ] 在 T1–T6 的针对性检查全部通过后，依 [版本流程](../guides/maintaining.md#releases)
  把根与所有已有版本字段的 manifest（含 VS Code 扩展）从精确的 `0.6.9` 改为 `0.7.0`；
  手动更新 `bun.lock` 的 workspace 版本行，更新 `scripts/release-config.test.mjs`
  与恢复指南；`docs/knowledge/` 与 v0 契约 Published 行不改。
- [ ] 使用文档、Skill、spec 索引注明 0.7.0 **未发布**。
- [ ] `bun run prepare:release` 与打包检查生成本地候选；配套仓库以这些本地候选完成消费验收，
  不从注册表安装。证据归档到配套仓库约定的 releases 目录。

依赖：T1–T6。验证：`git grep -n '0\.6\.9'` 只剩历史记录、`bun test scripts/release-config.test.mjs`、
`bun run check:packaging`、配套仓库消费检查。

### T8：最终验收与源码交付

- [ ] 按 maintaining 顺序运行 `docs:build`，然后直接运行 `bun run verify`（不接管道）以及
  `bun run check:browser`；以日志判断退出状态。
- [ ] 复核 spec §9 全部适用项，旧 token 只出现在升级映射、拒绝测试与冻结历史证据中。
- [ ] 写实施记录（修改范围、生成检查、浏览器与消费证据、版本同步、提交、未发布状态），
  将 spec 与本计划标为完成；检查差异，提交并推送 TeaCSS `master`。配套仓库的提交与推送
  按其各自规则另行处理。

依赖：T7。

## 3. 并行与所有权

T0 → T1 串行。T1 合入后：T2、T3、T5、T6 可并行；T4 等 T3 的词汇与生成表合入后开始。
`categories.ts` 与 `*.generated*` 只由 T3 / T4 依次修改；Storybook 共享外壳由 T4 单独负责。
T7、T8 串行收尾。

## 4. 决定与风险

1. **配套仓库范围（2026-10-08 用户确认）**：`astro`、`react`、`website`、`brands` 全部迁移；
   `aider` 无命中，只记录扫描结果。未完成验证的仓库在交付记录中标为未完成，不宣称跨仓完成。
2. **`astro` 基线与执行方（用户确认）**：基于其 `master` 在独立 worktree 中迁移；实施时重新记录 HEAD。迁移由以 `astro` 为工作目录的独立会话
   使用 `teasim-astro` skill 自行完成；本会话提供九项映射、本地 TeaCSS 构建 / 0.7.0 候选，
   并核对其提交、检查结果与旧 token 扫描，不直接改 `astro` 源码。
3. 合并策略：`sameAtom` 会把新键推断为 `ali` 等 atom，破坏 place 覆盖；T1 的直接断言是唯一防线。
4. Skill 字节预算接近上限，T5 可能需要精简已有段落。
5. 0.7.0 后续需求未定；若在本计划执行中加入，T7 升版前重新确认范围。
