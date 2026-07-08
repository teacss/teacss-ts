# Specs

This folder holds executable, SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The current v0 language and status overview lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Specs here lock down accepted behavior slices, often before they ship, and remain the executable contract after implementation.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Index

- [v00.01 Spacing and sizing axis aliases](v00.01-spacing-sizing-axis-aliases.md) - Implemented / P1: locks spacing and sizing so `x/y` mean logical inline/block, logical spacing edges use `p-s:` / `p-e:` / `p-u:` / `p-d:` and `m-s:` / `m-e:` / `m-u:` / `m-d:`, and physical edges use `p-t:` / `m-t:` instead of compact `px:` / `mx:` / `pt:` / `mt:`.
- [v00.02 Standard Story learning gallery](v00.02-standard-story-learning-gallery.md) - In Progress / P1: tracks the full Standard Storybook rewrite toward padding/background-color quality.
- [v00.03 Inset spacing axis migration](v00.03-inset-spacing-axis-migration.md) - Implemented / P1: keeps inset in spacing while reopening logical inset axes as `inset-x:` / `inset-y:`, logical edges as `inset-s:` / `inset-e:` / `inset-u:` / `inset-d:`, and physical edges as `inset-t:` / `inset-r:` / `inset-b:` / `inset-l:` without direct `top:` / `right:` / `bottom:` / `left:` token compatibility.
- [v00.04 Storybook TeaCSS style system](v00.04-storybook-teacss-style-system.md) - Draft / P1: plans the migration of Storybook's own docs chrome and demo scaffolding from static inline styles to `preset-standard` TeaCSS utilities.
- [v00.05 Border radius family migration](v00.05-border-radius-family-migration.md) - Implemented / P1: migrates border-radius authoring from `rounded-*` and direct `border-*-radius:` forms to one `radius-*` family with logical sides `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` and logical corners `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:`.
- [v00.06 Gutter axis token migration](v00.06-gap-row-column-migration.md) - Implemented / P1: renames gutter axis tokens to `gap-x:` / `gap-y:` and `rule-x*` / `rule-y*`, removing `column-gap:` / `row-gap:` and `column-rule*` / `row-rule*` as TeaCSS syntax without compatibility aliases.
- [v00.07 Global direction map migration](v00.07-global-direction-map-migration.md) - Implemented / P1: promotes spacing's `x/y/s/e/u/d/t/r/b/l` direction contract into the shared helper map and removes older helper-direction aliases such as `is` / `ie` / `bs` / `be`.
