# Specs

This folder holds executable, SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The record of what the current version **already implements** lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Specs here lock down **future** behavior before it ships.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Index

- [`v00.30-fixes-and-changes.md`](v00.30-fixes-and-changes.md) — 修复与变更批次(`status: implemented`;#1–#6、#8–#10 已实现,#7 作废)。
- [`v00.31-gallery-regroup.md`](v00.31-gallery-regroup.md) — 画廊按 CSS 模块重排为 29 组(`status: planned`,待执行)。

已实现的 v00.01(取消按值分派的重载前缀)、v00.02(取消并存的缩写别名)与 v00.03(`overscroll`→`overscroll-behavior`、`size`→`square`、`border-image-repeat`→`border-repeat`;逻辑方向三字母调整已取消)不再保留契约文档 —— 现状记录在 [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md),git 历史保留原 spec。
