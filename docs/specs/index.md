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

- [v00.01 · 取消按值分派的重载前缀](v00.01-remove-overloaded-prefixes.md) — Implemented:每个前缀一一对应一个属性,删除 `bg:`/`text:`/`border:`/`shadow:` 等按值分派的重载前缀,改用显式单属性前缀;按前缀族分批落地,穷举测试。
- [v00.02 · 取消并存的缩写别名](v00.02-remove-duplicate-abbreviations.md) — Implemented:v00.01 的对偶 —— 一个属性只保留一个前缀。策略 = curated「最清晰好记者胜」:清晰短名(`vis`/`z`/`d`/`iso`/`grow`/`mix-blend`/`snap-*` …)留短,晦涩/过泛短名(`fwt`/`lsp`/`justify-c`/`scroll`/`box` …)留全称;颜色族统一 `-color`(`accent-color`/`caret-color`/`fill-color`/`stroke-color`);font 规范化到真实 CSS 名;decoration 丢 `text-`。空间短前缀(`p`/`m`/`w`/`h`)保留。14 族分批落地(#496–#509)。
