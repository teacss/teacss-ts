# Specs

This folder holds active, executable SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The current v0 language and status overview lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Implemented behavior is locked by code and tests; completed specs are removed from this folder and remain available through git history.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Each spec should include a post-implementation test cleanup note: after implementation, delete redundant test cases that only covered old spelling, duplicated matrices, or temporary migration scaffolding.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Active specs

- [`v00.56-mask-stop-explicit-fields.md`](v00.56-mask-stop-explicit-fields.md) — Accepted / P1：expand/migrate 已实施；edge 与 typed mask gradient 使用固定索引和显式字段，typed alias 已 contract，edge alias gate 仍待单独批准。
- [`v00.57-unified-gradient-stop-indexes.md`](v00.57-unified-gradient-stop-indexes.md) — Accepted / P1：统一通用 gradient、typed mask 与 edge mask 的 `1…9` 数字语义，并执行冲突数字索引的 breaking migration。
- [`v00.58-typed-mask-setup-and-slot-arguments.md`](v00.58-typed-mask-setup-and-slot-arguments.md) — Accepted / P1：为 typed mask 增加显式 `to / shape / from` setup 与非空 `mask-*:[…]` 完整单槽参数，并 contract typed stop aliases。
- [`v00.59-remove-generated-mask-gradients.md`](v00.59-remove-generated-mask-gradients.md) — Accepted / P1：从通用 gradients 删除 `mask-g:*` / `mask-g-*` surface，所有 mask gradient 统一由 typed masking family 管理。
