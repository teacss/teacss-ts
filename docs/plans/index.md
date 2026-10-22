# Implementation plans

Plans track execution and verification. Approved behavior belongs in
[specifications](../specs/index.md); completing a plan does not establish publication.

| Plan | Status |
| --- | --- |
| [Rust 引擎下集成构建提速](rust-engine-integrations.md) | In progress。T0–T3 已合并（#902–#904）：Rsbuild 生产构建去掉重复的 lightningcss（rs 391 → 361 ms）、扫描源文件一次原生抽取（Bun 入口 146 → 138 ms）、缓动守卫精确预检（有字面量 Bézier 时 44 → 5 ms，Vite 插件冷导入约少 40 ms），产物逐字节不变。剩余：T5 Rsbuild dev 复用入口生成器；C1 已由 teacss-rs 接受，随 0.9.0-alpha.4；T4 发布后收口。 |
| [Vite 构建管线提速](vite-build-pipeline.md) | Done 2026-10-21（#890–#893）。ts 1000 × 300 的 `transform` 1 857 → 14 ms；20000 × 300 的 `build()` ts 3 723 → 1 600、rs 1 396 → 1 155 ms；输出哈希全部不变。后续去掉 `preprocessCSS` 后，`bench run` 墙钟 ts 20000 × 300 为 1 680 ms，达到 2 100 的目标；构建输出少一条重复前缀声明，基线哈希已更新。 |
| [Standard design follow-through](standard-design-follow-through.md) | Done 2026-10-19; design gaps, docs and Skill synchronized. Three-browser dev/static acceptance and full verification: [evidence](standard-design-follow-through-evidence.json). Published in 0.8.5. |
| [Geist alignment](geist-alignment.md) | Implementation complete 2026-10-19. [Final evidence](geist-alignment-evidence.json), [independent review](geist-alignment-review.md), [font measurements](geist-font-evidence.md) and [decision log](geist-alignment-decisions.tsv). 0.8.5 published to npm and the Marketplace from `786b4d40`; downstream notified 2026-10-21. |
| [Dense Storybook presentation](storybook-dense-presentation.md) | Delivered via [PR #852](https://github.com/teacss/teacss-ts/pull/852): dense chrome, real Inset context and keyboard repairs; 544 pages/764 scenes pass in development and static builds across three engines. Released in 0.8.0. |
| [Data semantics across surfaces](data-semantics-across-surfaces.md) | Implemented from `20e75920`: T1–T7 and DS00a–DS06 pass, including bare verify/browser and development/static Storybook in three engines. Released in 0.8.0. Delivery checkpoints in the [decision log](data-semantics-decisions.tsv); retained reports in the [evidence archive](data-semantics-evidence.json). |
| [Official state looks](official-state-looks.md) | Completed 2026-10-09; all 418 surviving shortcuts byte-identical, verify and browser matrices pass. Released in 0.8.0. |
| [Official looks, modifiers and density](official-looks-modifiers-density.md) | Completed 2026-10-09; verify and browser matrices pass, including a new density round (32/36/24 in three engines). Released in 0.8.0. |
| [Official dense tables and forms](official-dense-table-form.md) | Completed 2026-10-09 including the Standard dark shadow; verify and browser matrices pass with two new rounds (row heights, shadow edge contrast). Released in 0.8.0. |
| [Official radius rules](official-radius-rules.md) | Completed 2026-10-10; 45 story radius violations cleared, verify and browser matrices pass. Released in 0.8.0. |
| [Standard Alignment shorthands (0.7.0)](standard-alignment-shorthands.md) | Completed; TeaCSS 0.7.0 published from `f139b50b`, Astro and React upgraded against the published packages. |
| [Official background patterns](official-background-patterns.md) | Completed; TeaCSS 0.6.7 published, Storybook verified, and Aster migrated after real published-package consumer acceptance. |
