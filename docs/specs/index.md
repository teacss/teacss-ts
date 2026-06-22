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

- [v00.03 · 调整部分留短前缀](v00.03-adjust-short-prefixes.md) — Accepted(待实现):`overscroll`→`overscroll-behavior`、`size`/`min-size`/`max-size`→`square`/`min-square`/`max-square`、`border-image-repeat`→`border-repeat`;原逻辑方向三字母 → 完整 CSS 属性名的调整已取消;v00.02 其余留短维持不变。

已实现的 v00.01(取消按值分派的重载前缀)与 v00.02(取消并存的缩写别名)不再保留契约文档 —— 现状记录在 [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md),git 历史保留原 spec。
