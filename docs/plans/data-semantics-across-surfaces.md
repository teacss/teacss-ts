---
source-spec: data-semantics-across-surfaces
target-version: 0.8.0
status: completed
---

# 三面一数据实施计划

计划日期：2026-10-10，同日按第二次修订改写。唯一行为依据为[规格](../specs/data-semantics-across-surfaces.md)（下称 spec）。
在 v10（`55f60bb1`）之后执行；全程不发布、不改版本号。规格已于同日 accepted（开放问题 1 至 4 答复），任务按序执行。

## 1. 规划时基线

- 引擎（从代码读出，2026-10-10）：`@custom` 只有块形式，语句被 `scanCustomBlocks` 与 `parseEntry` 忽略，
  `diagnoseEntry` 只对 `@custom theme` 报错；`customToTheme` 把值透传进 `theme.colors.<name>.<step>`；
  `theme-variables.ts` 原样输出 `--color-<name>-<step>`；`preflights/theme.ts` 按需输出时顺着 `var()` 带出依赖；
  `helpers/color.ts` 只在 `theme.colors` 有该步时解析 `name-step`；`validateRolePalettes` 只接受 `BUILTIN_ROLE_PALETTES`；
  语言服务用 `customToTheme` 把入口的 `@custom` 块补丁进 generator 的 theme 再生成补全。
- 现状：`stories/concepts/density/DensityPage.tsx` 的图表常量直接写 8 个色系名、`indigo` 顺序阶与 `indigo`/`crimson` 发散；
  资产行 5 条，无类别列。`index.css` 没有字典。没有 `concepts/report` 页。
- `@focused` 迁移面（2026-10-10 grep）：20 个文件 29 处，含 `index.css`、config 与 preset 测试、`theme-browser-roles.ts`、
  `theme-browser-contrast.ts`、Standard README、postcss / rsbuild / language-service 测试、`ThemeReference.tsx`、
  Skill `setup.md`；`data-css-focused` 在 5 个文件。历史提案与规格（v0.6.2、v05）不改，只记在升级指南。
- Skill 主参考 113,357 字节，预算 150,000。
- 受影响的既有测试与生成物：config 与 preset-standard 的入口测试、`rules.generated`、learning 场景、
  `navigation-baseline.json`、`audit-story-structure.test.mjs` 的计数、`check-demo-classes`；`check:generated`
  若 `gen-syntax` 列出入口语句则需重新生成。

## 2. 任务

- [x] T1 别名语句
  - Depends on：无
  - Acceptance：先用一次性脚本证实退路（spec DS00a：按步 `var()` 字典编译通过、按需输出两条定义、深色翻转），
    证据记入 spec §12；再实现 `@custom <name> "<family>";`：`parseEntry` 的语句分支把它展开为一个基础
    `@custom` 块的 13 条声明并保持源码顺序；§3.1 的名字与目标校验及 §3.3 的诊断（目标校验落点在此决定并写回 spec）；
    语言服务的语义着色；`<name>` 为角色时覆盖默认映射，`focused` 可绑 `primary`/`neutral`，其它角色目标与互指报环；
    spec §7 引擎测试三组全部通过（DS00b），含角色四例。同一任务删除 `@focused` 列表（spec §3.5）：列表指令减为六个，
    `@focused` 报已删除，focused 不再有候选块；config、preset-standard、preset-official 与三个集成的测试改写（DS00c）。
  - Verify：`bun test packages-engine/config packages-presets/preset-standard packages-presets/preset-official packages-integrations/directives packages-integrations/postcss packages-integrations/rsbuild packages-integrations/language-service`；
    `bun run check:generated`。
  - Scope：spec §9 "语句"一行。

- [x] T2 纪律测试先行
  - Depends on：无
  - Acceptance：`scripts/story-surface-discipline.test.mjs` 按 spec §7 写好；对现状运行报出 density 页的 8 个色系、17 个完整颜色类名 token
    （预期失败）；自检样例通过；report 目录不存在时跳过报告页规则而不报错。
  - Verify：`bun test scripts/story-surface-discipline.test.mjs`。

- [x] T3 字典、共用数据与 density 页
  - Depends on：T1、T2
  - Acceptance：`index.css` 用别名语句写 spec §6 的字典；`stories/concepts/data/portfolio.ts` 抽出资产行并加类别与出租率；
    density 页图表常量改为含义名，资产表加类别列，面板文字改写；T2 的测试对 density 页转绿；
    切换 primary 与模式，图表面板颜色只随模式变。`index.css` 的 `@focused` 列表改为 `@custom focused "primary";`，
    `.storybook/preview.tsx` 去掉 focused 全局，`ThemeReference.tsx` 的说明改写；切换 primary 时焦点环跟着变。
  - Verify：`bun test stories scripts/story-surface-discipline.test.mjs`；`bun run scripts/check-demo-classes.mjs`；
    `bun run gen:learning` 后 `bun run audit:learning`。
  - Scope：`index.css`、`stories/concepts/density/DensityPage.tsx`、`stories/concepts/data/portfolio.ts`。

- [x] T4 report 页
  - Depends on：T3
  - Acceptance：`stories/concepts/report/ReportPage.tsx` 与 `report.stories.tsx` 按 spec §4 至 §6；注册点六处；
    T2 的报告页规则转绿；KPI 变动色用示例字典的 `up` / `down`，不用状态色；页面不写 `data-css-appearance`，模式随全局。
  - Verify：`bun test stories scripts/story-surface-discipline.test.mjs`；`bun run audit:story-structure`；
    `bun run docs:build` 后 `bun run audit:storybook-navigation`。
  - Scope：`stories/concepts/report/`、`.storybook/preview.tsx`、`.storybook/navigation-baseline.json`、
    `navigation.ts`、`scripts/audit-story-learning.mjs`、`scripts/audit-story-structure.test.mjs`、`index.css` 的 `@source`。

- [x] T5 浏览器一轮
  - Depends on：T4
  - Acceptance：spec §7 三项断言（同一含义同一值、字典翻转、焦点组合）加入 `check:browser` 的矩阵，两种模式各一次；
    `theme-browser-roles.ts` 与 `theme-browser-contrast.ts` 里用 `data-css-focused` 的路由改为 `@custom focused "primary"`
    的路由；三引擎通过。
  - Verify：`bun run check:browser`。
  - Scope：`scripts/check-browser.mjs` 或 `check-official-browser.mjs` 及其路由夹具，按现有矩阵的组织方式放置。

- [x] T6 文档与 Skill
  - Depends on：T1
  - Acceptance：spec §8 全部，含 `@focused` 的替换表与 README、Standard README 的角色句；v05 与 v0.6.2 提案的 Status
    各加一行指向 v11（focused 选择删除；图表色系退到字典后）；预算测试与链接检查通过。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；`bun scripts/check-skill-links.mjs`。
  - Scope：`README.md`、`packages-presets/preset-standard/README.md`、`skills/teacss/references/{setup,standard,design,patterns,upgrading}.md`、
    `docs/guides/upgrading-to-0-7.md`。

- [x] T7 目检、门禁与状态
  - Depends on：T4、T5、T6
  - Acceptance：Storybook 目检 DS04；`bun run verify` 退出码 0；`check:browser` 通过；spec §12、本文 §4、
    提案 Status、三个索引更新；v0 契约记录语句与使用约定。
  - Verify：`bun run verify`（裸命令，不接 `tail`）；`bun run check:browser`。

按已批准的交付顺序串行执行；每个单元通过相关检查后进入下一单元。

## 3. 风险

- T1 已定：解析层把来源、名字、目标与展开声明放在同一 `EntryCustomBlock.alias`；config 的纯
  `resolveCustomTheme` 校验解析后的 theme，构建与 LSP 临时文档共用。spec §3.3 已记录。
- `000` 一律展开为 `var(--color-<family>-000, white)`（spec §3.2），与角色默认一致；T1 测一个带 `000` 与一个不带的目标。
- 角色绑定与列表并存时，默认块与候选块的顺序决定层叠；现有 `roleBlocks` 已在默认之后输出，T1 用
  `@custom success "green"` 加 `@success "jade"` 的用例守住。`focused → primary` 的引用链要通过 `validateRolePalettes`
  的"候选不得引用角色变量"检查：默认映射不是候选，不在该检查内，T1 以用例证实。
- 新增 concepts 页会改变导航基线与 learning 计数；按 density 页先例更新六个注册点。
- 纪律测试对色系名的匹配要带边界（`-<step>` 或 `:<family>-`），否则 `sky` 会误报 `skyline` 之类的英文。
- 删除 `@focused` 会让还写着它的消费者入口在升级后构建失败：Teasim 的 astro / react 按既定方式在 TeaCSS 发布后
  由各自的会话迁移；本仓库只负责升级指南的替换表。`docs/knowledge/role-css-output.md` 等历史记录不改。

## 4. 执行记录

- 2026-10-10：基线 `20e75920`；452 个配置、角色及语言服务测试通过。按步字典退路与 Skill 链接检查通过；coverage manifest 过期，先重新生成。
- 决策追加在 [决策日志](data-semantics-decisions.tsv)；可提交的机器报告汇总存于 [验证证据](data-semantics-evidence.json)。早期只保留命令输出的历史计数有明确说明，最终全量门禁重新覆盖这些行为；[裸 verify 输出](data-semantics-verify.txt)保留实际门禁结果。

- T1：纯 config 校验器、13 步展开、六列表/七角色、LSP 与 CSS 出口已实现；新增 9 个别名测试与 2 个编辑器测试。聚焦测试通过，生成物、Skill 检查及三引擎浏览器通过；完整 `verify` 重跑 12,157 测试通过。首次完整门禁的三个原有超时及复验记录保留在日志。

- T2/T3：纪律测试对原 density 预期失败（17 token / 8 色系），迁移后转绿；共用业务数据、类别顺序、出租率与含义类，选中类留在 density。完整入口 demo verifier 与 learning audit 通过。
- T4：report 已注册在 density 后，六处核对完成；`index.css` 既有 `@source` 排除已覆盖新目录，无需重复增加。报告与纪律测试、结构审计及 docs:build/navigation 全部通过（544 leaves / 764 scenes）。
- T6：README、config/Standard README、Skill 与升级替换表同步；Skill 21 测试及链接检查通过。保留体积门禁失败/修复记录；主参考总量在 150,000 以内，各文件小于 18,000 字节。
- T5：裸 `bun run check:browser` 退出码 0；Chromium 153、Firefox 155、WebKit 26.6 各通过 theme 49 路由 / 3,748 断言、spacing 12 / 8,652、regressions 4 / 52、Official 79 / 12,799，保留强制颜色回归。
- T7：开发与静态 Storybook 各三引擎通过 544 leaves / 7 deep checks；sections、polish、contextual 与 spacing consumers 全绿。density/report 各模式、桌面与窄屏共 16 个视图验证，窄屏滚动修复的 705→390 实验保留于证据文件。完成状态同步后的裸 `verify` 重跑 12,161 测试 / 428 文件 / 零失败；原有补全性能用例的一次 1.04s 超时、68ms 聚焦复验与不改门限的全量复验均保留。
- 独立需求审查（gpt-6-astra）与跨模型日志审查（gpt-5.6-sol）发现的问题已修复；交付按用户授权创建 PR、合并并同步远端 master。版本保持 0.7.2，未发布。

- 交付：数据与报告单元提交 `e4e65dfc`；[PR #851](https://github.com/teacss/teacss-ts/pull/851) 已合并，合并提交 `f105ee9a`。本地 master 快进到远端，四个任务提交均在 origin/master 中；`git push origin master` 确认 up-to-date，交付检查点工作树干净。随后只提交本条交付记录及证据归档。
