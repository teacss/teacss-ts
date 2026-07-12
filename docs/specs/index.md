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

- [`v00.60-generated-mask-gradient-layers.md`](v00.60-generated-mask-gradient-layers.md) — Accepted / P1：让 `mask-g:linear`、`mask-g:radial`、`mask-g:conic` 统一进入固定三槽 source 并 additive 组合，增加 family-specific component 与 `1…9` stop override；验证并迁移完成后删除重复的 typed `mask-linear` / `mask-radial` / `mask-conic` 公共 families，只保留 directional edges 与标准 mask properties；background 与 border 保持单层。
