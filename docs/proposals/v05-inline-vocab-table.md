# v05 · Inline Vocabulary Table (drop the Docs page)

- **Status**: Draft

## Decisions (resolved)

- **Remove `@storybook/addon-docs` entirely.** With per-category MDX gone, there is no remaining MDX to compile, so the addon is uninstalled and dropped from `.storybook/main.ts` (and `.mdx` removed from the stories glob). The 26 per-category `.mdx` Docs pages and `Introduction.mdx` are deleted. Any "how to read"/intro content, if wanted, becomes a plain CSF story later — not part of this change. (Resolves open question on addon-docs.)
- **Table mounts in the story render** (default): each category's story composes `<…Demo />` + `<VocabTable rows={tables[category]} />` on one page, keeping the demo components purely illustrative. Confirm at `/spec`.
- **No pagination.** Large tables render in full on the canvas — even `mask-gradients` (~7900 rows). No capping/paginating. (Resolves the large-table open question.)
- **Source**: refines [v04 · Vocabulary Reference Docs](v04-vocabulary-reference-docs.md) (keeps its generator + data, changes the presentation) and restores the single-leaf navigation of [v03.2](../specs/v03.2-gallery-flatten-sidebar.md). Grounded in [[no-source-attribution]].

## Problem (why now)

v04 gave every rule category a separate `@storybook/addon-docs` **Docs page** holding its class→CSS table, beside the v03 demo story. In practice that re-introduced exactly what v03.2 removed: each `rules/<category>` is now a **two-child group** (`Story` + `Docs`) instead of a single clickable leaf — an extra navigation level for every category. It also pulled in `addon-docs` + MDX (26 `.mdx` files) for what is really just "render a table".

The table content is good; the **packaging** is heavier than needed. The same class→CSS table could live directly on the existing demo page via a shared component, keeping one leaf per category and dropping the MDX/Docs layer.

## Proposed direction (what / how-far)

Render the class→CSS table as a **shared React component** on each category's existing **story page**, below the demo — so each `rules/<category>` is a single leaf again (demo + table on one page), and the per-category MDX Docs pages go away.

Direction, not implementation:

- **Reuse v04's data, drop v04's pages.** The generator (`gen-vocab.mjs`), the generated `tables.generated.json`, and the `VocabTable` component stay — they're the single source of truth. What's removed is the 26 per-category `.mdx` Docs pages and the separate `--docs` sidebar entries.
- **One page per category, again.** Each category's demo page shows the demo first, then its full reference table from the same generated data. Restores the v03.2 single-leaf navigation (no `Story`/`Docs` split).
- **A table component each page uses.** The presentational `VocabTable` (already exists) is mounted on each category page with that category's rows — "each page uses this component" as the user put it.
- **Same taxonomy.** Still `rules/<category>` under the existing `storySort`; nothing about titles/ordering changes.

## Scope

**In scope**

- Mounting `VocabTable` (fed the category's generated rows) on each category's demo page, below the demo.
- Removing the 26 per-category `.mdx` Docs pages and the `--docs` sidebar entries.
- Restoring single-leaf navigation per category (no extra Docs level).
- Deciding the fate of `@storybook/addon-docs` and `Introduction.mdx` (see open questions) — if MDX is no longer needed, revert the addon.

**Out of scope**

- The generator, `tables.generated.json`, `categories.ts`, and `gen:vocab` wiring into `docs:build` — all kept as-is (v04 stands for the data).
- Any change to what's in the table (still exhaustive, generated, English) or to rule behavior/CSS.
- Re-deriving or re-curating the value mappings.
- `docs/knowledge/vocabulary.md` (still the canonical Chinese list).

## Rationale

v03.2 established that one clickable leaf per category is the right navigation; v04's Docs pages quietly regressed it for the sake of a table that doesn't actually need its own page or MDX. Moving the table onto the demo page via the existing `VocabTable` component keeps the v04 value (exhaustive, generated, single-source table) while removing the extra layer and the addon-docs/MDX surface — simpler packaging, same content. Reusing the generated data preserves the single-source-of-truth guarantee; this is purely a presentation change.

## Open questions

(addon-docs removal, table placement, and large-table handling are resolved above.)

1. **`docs:build` under bun.** Removing addon-docs/MDX should only simplify the build — confirm it stays green and complete (an implementation check, not a design decision).

## Handoff

Once accepted, `/spec` writes the change to `docs/specs/` (as `v05.*`) referencing this proposal: where `VocabTable` mounts, the removal of the MDX Docs pages, the addon-docs/intro decision, and the single-leaf verification — superseding v04's page-model requirements while keeping its generator.
