# v06 · Property-Level Page Split (teasim-style)

- **Status**: Draft

## Decisions (resolved)

- **First story = the demo; the rest = per-property tables.** Each `rules/<category>` group leads with a **demo story** (the existing `<Category>Demo`, kept), followed by **one table-only story per CSS property**. So `rules/sizing` becomes: a demo leaf, then `width`, `min-width`, `max-width`, `height`, `min-height`, `max-height`, `size`. (Resolves the demo open question — keep the demo, but only as the group's first page.)
- **Demos are kept** (not dead code): the 25 demo components stay, each as its category's lead story. The per-property pages are table-only (generated). `vocabRender` is reworked so the demo and the per-property tables are separate stories rather than one combined page.
- **Source**: reorganizes the gallery from [v03](v03-rules-storybook-gallery.md) / [v05](v05-inline-vocab-table.md), mirroring the page split of `styles.teasim.com` — the same UnoCSS port the vocabulary came from ([[vocabulary-source-teasim]]). Reuses the v04 generator/data ([[vocabulary-doc-required]]).

## Problem (why now)

Each `rules/<category>` is currently a **single page** holding one curated demo plus that category's entire class→CSS table — for big categories that's thousands of rows on one page (`borders` ~2000, `mask-gradients` ~7900). It's hard to scan: to find `max-width` you load `sizing` and search a 465-row mixed table.

`styles.teasim.com` (the vocabulary's source) splits the same vocabulary **by CSS property**: `rules/sizing` is a group of 7 stories — `width`, `min-width`, `max-width`, `height`, `min-height`, `max-height`, `size`; `rules/spacing` is `padding` / `margin` / `space`; `rules/layouts` is ~20 property stories. Each page is one property, scannable on its own. Our gallery has the same data but a coarser, harder-to-browse page model.

## Proposed direction (what / how-far)

Split each rule category into **one story per CSS property**, under the existing `rules/<category>` group — matching teasim. So `rules/sizing` becomes the leaves `width`, `min-width`, `max-width`, `height`, `min-height`, `max-height`, `size`, each showing just that property's class→CSS table (and, where useful, a small focused demo).

Direction, not implementation:

- **One story per property, grouped by category.** Sidebar: `rules › sizing › width | min-width | … | size`. The category is the group; properties are the leaves. (This deliberately adds a level back vs v05's single leaf — but organized by property, which is the point.)
- **Granularity = per CSS property** (teasim's split: `width`, `min-width`, `max-width` separate), not coarser bucketing. The grouping comes from the data: `categories.ts` already groups by property, so each group becomes a page.
- **Tables sliced per property.** Reuse the v04 generator and `tables.generated.json`; the rows for one property feed one page. No re-curation of values.
- **Reuse `VocabTable` and `vocabRender`.** Same components, just keyed by property instead of whole category.

## Scope

**In scope**

- Splitting each category's page into per-property stories under `rules/<category>`, named by the CSS property.
- Keying the generated table data by property (so each property page renders its own rows).
- Adapting `categories.ts` so each group carries a property label (the page identity).
- Updating the gallery's story files / `storySort` to produce the per-property leaves.

**Out of scope**

- The generator mechanism, the value sets, and the *content* of the tables (still exhaustive, generated, English) — only how rows are partitioned into pages changes.
- Rule behavior, syntax, emitted CSS.
- `docs/knowledge/vocabulary.md` (canonical Chinese list).
- Reintroducing addon-docs/MDX (the pages stay CSF stories).

## Rationale

The vocabulary was ported from `styles.teasim.com`; adopting its page split keeps the reference and our gallery navigable in the same shape, which is what makes a utility-framework site browsable (you go to the property you want, not a giant category dump). The data is already property-grouped in `categories.ts`, so this is mostly a presentation/partitioning change over the v04 generator — no new data work, no re-curation. It trades v05's single-leaf-per-category for a category→property hierarchy, justified because the grouping is meaningful and matches the source.

## Open questions

(Demo handling is resolved above — table-only.)

1. **Property naming / coverage.** Use the CSS property name as the page (`min-width`), or the TeaCSS prefix (`min-w`)? And do overloaded/multi-prefix properties (e.g. `text:` covering align/transform/wrap) map to one page per CSS property or one per prefix? (Lean: CSS property name, matching teasim.)
2. **Very small vs very large properties.** Some properties have a handful of values, some (colors on `bg`/`border-color`) still hundreds. Per-property mostly helps, but color properties stay large — acceptable, or sub-split colors further?
3. **Story count.** This produces ~120–150 stories total (vs 25). Confirm that volume is wanted (it matches teasim's scale) and that `storySort` keeps a sensible per-category order.

## Handoff

Once accepted, `/spec` writes the change to `docs/specs/` (as `v06.*`) referencing this proposal: the per-property story model, how `categories.ts`/the generator key data by property, the demo decision, and the `storySort`/navigation result — building on v04's generator and v05's CSF stories.
