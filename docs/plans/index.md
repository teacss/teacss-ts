# Implementation plans

Plans track execution and verification. Approved behavior belongs in
[specifications](../specs/index.md). Completed cross-repository plans remain in Git
history, linked from their specifications. Completing a plan does not establish publication.

| Plan | Status |
| --- | --- |
| [Rust 引擎下集成构建提速](rust-engine-integrations.md) | Closed 2026-10-26：#964 移除了 teacss-ts 的 Rust 引擎，T0–T3 已合并（#902–#904），其余不再适用。 |
| [性能迭代循环](perf-iteration-loop.md) | Closed 2026-10-26：所有者停止 teacss-ts 的性能迭代，性能由 teacss-rs 的同名集成负责。最后的 TS 引擎剖析见 [知识库](../knowledge/ts-engine-build-profile.md)。 |
| [Vite 构建管线提速](vite-build-pipeline.md) | Done 2026-10-21（#890–#893）。ts 1000 × 300 的 `transform` 1 857 → 14 ms；20000 × 300 的 `build()` ts 3 723 → 1 600、rs 1 396 → 1 155 ms；输出哈希全部不变。后续去掉 `preprocessCSS` 后，`bench run` 墙钟 ts 20000 × 300 为 1 680 ms，达到 2 100 的目标；构建输出少一条重复前缀声明，基线哈希已更新。 |
| [Standard design follow-through](standard-design-follow-through.md) | Done 2026-10-19; design gaps, docs and Skill synchronized. Three-browser dev/static acceptance and full verification: [evidence](standard-design-follow-through-evidence.json). Published in 0.8.5. |
| [Dense Storybook presentation](storybook-dense-presentation.md) | Delivered via [PR #852](https://github.com/teacss/teacss-ts/pull/852): dense chrome, real Inset context and keyboard repairs; 544 pages/764 scenes pass in development and static builds across three engines. Released in 0.8.0. |
| [Official dense tables and forms](official-dense-table-form.md) | Completed 2026-10-09 including the Standard dark shadow; verify and browser matrices pass with two new rounds (row heights, shadow edge contrast). Released in 0.8.0. |
| [Official radius rules](official-radius-rules.md) | Completed 2026-10-10; 45 story radius violations cleared, verify and browser matrices pass. Released in 0.8.0. |
