# Implementation plans

Plans track execution and verification. Approved behavior belongs in
[specifications](../specs/index.md); completing a plan does not establish publication.

| Plan | Status |
| --- | --- |
| [Vite 构建管线提速](vite-build-pipeline.md) | Active 2026-10-21. T1 easing 预检查、T2 core 快照比对、T3 内联字体扫描、T4 lightningcss 调查、T5 收尾；每步输出哈希不变。 |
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
