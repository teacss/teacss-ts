---
source-spec: data-semantics-across-surfaces
target-version: 待定
status: planned
---

# 三面一数据实施计划

计划日期：2026-10-10。唯一行为依据为[规格](../specs/data-semantics-across-surfaces.md)（下称 spec）。
在 v10（`55f60bb1`）之后执行；全程不发布、不改版本号。规格为草案：T1 至 T3 不依赖开放问题，可以先做；
T4 起需要开放问题 1 与 4 的答案。

## 1. 规划时基线

- 现状：`stories/concepts/density/DensityPage.tsx` 的图表常量直接写 8 个色系名（`CATEGORICAL`）、`indigo` 顺序阶
  与 `indigo`/`crimson` 发散；资产行 5 条，无类别列。`index.css` 没有字典。没有 `concepts/report` 页。
- 已发布的写法：`@custom { --color-<family>-<step>: … }` 注册自定义色系；`$name` 读取 `--name`
  （Skill `standard.md` Customization 段、`syntax.md` 变量段）。`@custom` 的值能否是 `var()` 未证实。
- Skill 主参考 113,357 字节，预算 150,000。
- 受影响的既有测试与生成物：`rules.generated`、learning 场景、`navigation-baseline.json`、
  `audit-story-structure.test.mjs` 的计数、`check-demo-classes`。

## 2. 任务

- [ ] T1 字典写法实测（prototype）
  - Depends on：无
  - Acceptance：一次性脚本用引擎编译含 spec §3 候选 1 的入口与 `bg-color:office-900`、`fill-color:occupancy-300`
    的标记；记录三项：`@custom` 是否原样输出 `var()` 值、按需输出是否带出两条定义、深色下计算值是否等于
    indigo 深色 900（浏览器或读变量链）。spec §3 只留一种写法，§12 记录证据。
  - Verify：脚本放 scratchpad，不入库；结果写进 spec §12。
  - Scope：无仓库改动。

- [ ] T2 纪律测试先行
  - Depends on：无
  - Acceptance：`scripts/story-surface-discipline.test.mjs` 按 spec §7 写好；对现状运行报出 density 页的 8 处色系名
    （预期失败）；自检样例通过；report 目录不存在时跳过报告页规则而不报错。
  - Verify：`bun test scripts/story-surface-discipline.test.mjs`。

- [ ] T3 字典、共用数据与 density 页
  - Depends on：T1、T2
  - Acceptance：`index.css` 字典（spec §6 的含义与色系）；`stories/concepts/data/portfolio.ts` 抽出资产行并加类别与出租率；
    density 页图表常量改为含义名，资产表加类别列，面板文字改写；T2 的测试对 density 页转绿；
    切换 primary 与模式，图表面板颜色只随模式变。
  - Verify：`bun test stories scripts/story-surface-discipline.test.mjs`；`bun run check-demo-classes`（按仓库脚本名）；
    `bun run gen:learning` 后 `bun run audit:learning`。
  - Scope：`index.css`、`stories/concepts/density/DensityPage.tsx`、`stories/concepts/data/portfolio.ts`。

- [ ] T4 report 页
  - Depends on：T3；开放问题 1（方向对）、4（只浅与衬线）
  - Acceptance：`stories/concepts/report/ReportPage.tsx` 与 `report.stories.tsx` 按 spec §4 至 §6；注册点六处；
    T2 的报告页规则转绿；开放问题 1 定了再补方向对的 KPI 变动色；开放问题 4 定了再加只浅的装饰器。
  - Verify：`bun test stories scripts/story-surface-discipline.test.mjs`；`bun run audit:story-structure`；
    `bun run docs:build` 后 `bun run audit:storybook-navigation`。
  - Scope：`stories/concepts/report/`、`.storybook/preview.tsx`、`.storybook/navigation-baseline.json`、
    `navigation.ts`、`scripts/audit-story-learning.mjs`、`scripts/audit-story-structure.test.mjs`、`index.css` 的 `@source`。

- [ ] T5 浏览器一轮
  - Depends on：T4
  - Acceptance：spec §7 三项断言（同一含义同一值、报告只浅、字典翻转）加入 `check:browser` 的矩阵；三引擎通过。
  - Verify：`bun run check:browser`。
  - Scope：`scripts/check-browser.mjs` 或 `check-official-browser.mjs` 及其路由夹具，按现有矩阵的组织方式放置。

- [ ] T6 文档与 Skill
  - Depends on：T3（字典写法定稿）
  - Acceptance：spec §8 六处；预算测试与链接检查通过。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；`bun scripts/check-skill-links.mjs`。
  - Scope：`README.md`、`skills/teacss/references/{design,standard,patterns}.md`。

- [ ] T7 目检、门禁与状态
  - Depends on：T4、T5、T6
  - Acceptance：Storybook 目检 DS05；`bun run verify` 退出码 0；`check:browser` 通过；spec §12、本文 §4、
    提案 Status、三个索引更新；v0 契约记录使用约定。
  - Verify：`bun run verify`（裸命令，不接 `tail`）；`bun run check:browser`。

T1 与 T2 改不同文件，可并行。T6 可与 T4、T5 并行。

## 3. 风险

- `@custom` 不接受 `var()`：退到候选 2，顺序阶要逐步起名；spec §3 与 §6 的字典随之改写，不改引擎。
- 报告页"只浅"的装饰器会在 html 上写 `data-css-appearance`，与 Storybook 工具栏全局冲突；卸载时必须恢复，
  否则污染其它故事。若冲突难处理，改为只在浏览器矩阵的独立路由上验证只浅，Storybook 页跟随全局并在说明里写明。
- 新增 concepts 页会改变导航基线与 learning 计数；按 density 页先例更新六个注册点。
- 纪律测试对色系名的匹配要带边界（`-<step>` 或 `:<family>-`），否则 `sky` 会误报 `skyline` 之类的英文。

## 4. 执行记录

无。
