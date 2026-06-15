# Specs

This folder stores executable SDD-style behavior contracts for TeaCSS. Each spec is an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Specs describe behavior that should be locked by tests; do not use them as brainstorming documents (use `docs/proposals/` for tradeoffs and pending direction).
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

> Convention: syntax uses a colon, not a dash (`p:4`, `bg:red`); conditions use `@` (`bg:red@hover`). Tests run on `bun:test`.

## Source proposals

- `v00.*` — derived from [v00 · Atomic language](../proposals/v00-atomic-language.md).
- `v01.*` — derived from [v01 · Shortcuts / Recipes](../proposals/v01-shortcuts-recipes.md).
- `v03.*` — derived from [v03 · Rules Storybook Gallery](../proposals/v03-rules-storybook-gallery.md).
- `v04.*` — derived from [v04 · Vocabulary Reference Docs](../proposals/v04-vocabulary-reference-docs.md).
- `v05.*` — derived from [v05 · Inline Vocabulary Table](../proposals/v05-inline-vocab-table.md).
- `v06.*` — derived from [v06 · Property-Level Page Split](../proposals/v06-property-page-split.md).

## Priority & dependencies

Critical path: **`v00.02` `@` condition axis** is the spine; **`v01.20` Recipe full-emit** is the largest net addition — the two high-risk gates. Low-dependency specs (`v00.15` / `v00.17` / `v01.18` / `v01.19`) can be done early in parallel.

> In the dependency column, `~N` marks a **soft dependency**: the spec's unit tests run independently (preset ships a default theme), but end-to-end correctness (CSS-variable resolution, breakpoint/container/spacing values) depends on `N`. `v00.08/11/12/13` soft-depend on `v00.15`; `v00.06`'s `@dark` class-trigger soft-depends on `v00.16`.

| Spec | Title | Priority | Scope | Depends | Size | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| [v00.01](v00.01-token-parsing.md) | Token parsing skeleton | P0 | core | — | M | M |
| [v00.02](v00.02-at-condition-axis.md) | `@` condition-axis parsing | P0 | core | 01 | L | **H** |
| [v00.03](v00.03-literal-regions.md) | Literal-region semantics | P0 | core | 01 | S–M | M |
| [v00.04](v00.04-selector-escaping.md) | Selector escaping | P0 | core | 01,02 | S | L |
| [v00.05](v00.05-pseudo.md) | Pseudo-class / pseudo-element set | P1 | preset | 02 | M | L |
| [v00.06](v00.06-relational-attr-media.md) | Relational / attribute / direction / media | P1 | preset | 02 | M | L |
| [v00.07](v00.07-not-prefix.md) | NOT prefix `@!x` | P1 | preset/core | 02 | S | L |
| [v00.08](v00.08-breakpoints.md) | Breakpoints | P1 | preset | 02 (~15) | S–M | L |
| [v00.09](v00.09-arbitrary-selector.md) | Arbitrary selector `@[…]` | P1 | preset | 02,03 | M | M |
| [v00.10](v00.10-arbitrary-at-rule.md) | Arbitrary at-rule | P1 | preset | 02,03 | S | L |
| [v00.11](v00.11-container-queries.md) | Container queries | P1 | preset | 02,08 (~15) | M | M |
| [v00.12](v00.12-value-rules.md) | Value rules (scale / negative) | P2 | preset | 01 (~15) | S–M | L |
| [v00.13](v00.13-palette-and-slash.md) | Palette and `/` | P2 | preset | 01 (~15) | M | M |
| [v00.14](v00.14-theme-variables.md) | `$` theme variables | P2 | preset/core | 01,02 | M | M |
| [v00.15](v00.15-theme-schema-merge.md) | Theme schema + deep merge + `$reset` | P2 | core/preset | — | M | M |
| [v00.16](v00.16-modes.md) | Mode system | P2 | preset | 14,15 | M–L | M |
| [v00.17](v00.17-layers.md) | Layers and outputToCssLayers | P2 | core | — | S | L |
| [v01.18](v01.18-shortcuts.md) | Shortcuts | P3 | core | 01,02 | S | L |
| [v01.19](v01.19-recipe-definition.md) | RecipeDefinition + defineRecipe + validation | P4 | core | — | M | L |
| [v01.20](v01.20-recipe-full-emit.md) | Recipe full-emit path | P4 | core | 19,02 | L | **H** |
| [v01.21](v01.21-recipe-selector.md) | Recipe selector (`:where` + data-attr) | P4 | core | 20,02 | M | M |
| [v01.22](v01.22-recipe-stage-order.md) | Recipe three-stage emit order | P4 | core | 20 | S | L |
| [v01.23](v01.23-recipe-override-contract.md) | Recipe override contract | P4 | core | 21 | S | L |
| [v00.24](v00.24-grouping.md) | Grouping `{decl;decl}@cond` | P5 | core | 01,02 | S–M | M |
| [v01.25](v01.25-remove-legacy-recipe.md) | Remove legacy recipe model | P5 | core | 20 | S | M |
| [v00.26](v00.26-e2e-and-docs.md) | End-to-end tests + docs (spans v0/v1) | P5 | all | all | M | L |
| [v00.27](v00.27-arbitrary-value-in-color-rules.md) | Arbitrary-value normalization in color rules (gap) | P2 | preset | 03,13 | S | L |
| [v00.28](v00.28-standard-vocabulary-expansion.md) | Standard preset vocabulary expansion (gap) | P2 | preset | 01,12 | L | L |
| [v00.29](v00.29-token-syntax.md) | Token syntax contract (consolidated) | — | core/preset | 01,02,03,24 | M | L |
| [v03.1](v03.1-rules-storybook-gallery.md) | Rules Storybook gallery (hand-authored, per category) | P2 | stories | — | M | L |
| [v03.2](v03.2-gallery-flatten-sidebar.md) | Flatten gallery sidebar nesting to one leaf per category | P3 | stories | v03.1 | S | L |
| [v04.1](v04.1-vocabulary-reference-docs.md) | Vocabulary reference docs — generated class→CSS tables via addon-docs | P3 | stories | v03.1 | L | M |
| [v05.1](v05.1-inline-vocab-table.md) | Inline vocab table on the demo page; drop addon-docs/MDX (supersedes v04.1 page model) | P3 | stories | v04.1 | S | L |
| [v06.1](v06.1-property-page-split.md) | Split each category into a demo page + one table page per CSS property (teasim-style) | P3 | stories | v05.1 | M | M |
| [v08.1](v08.1-full-test-coverage.md) | Tests for the 6 untested packages + a gate that fails on test-less packages | P1 | all | v08 | M | M |
| [v09.1](v09.1-language-service.md) | Extract @teacss/language-service (framework-agnostic intelligence); language-server becomes a thin LSP adapter | P1 | language-service, language-server | v09 | L | M |

> `v00.27` / `v00.28` are implementation gaps found in the 2026-05 review (not language defects; see each file).

## Sequencing

1. **Land `v00.02` first** (`@` axis normalization) — once green, `v00.05`–`v00.11` are a batch of isomorphic variants that can be filled in parallel.
2. **Do early in parallel** (not blocking the main line): `v00.15`, `v00.17`, `v01.18`, `v01.19`.
3. **`v01.20` is the second gate**: recipes move from token-driven to config full-emit — a dedicated stage with thorough tests.
4. The two high-risk items (`v00.02`, `v01.20`) each get a minimal verifiable case green first, then broaden.
