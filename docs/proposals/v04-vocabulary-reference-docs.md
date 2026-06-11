# v04 · Vocabulary Reference Docs (addon-docs)

- **Status**: Draft

## Decisions (resolved)

- **Single source of truth.** The reference tables are **derived, not hand-maintained**. Because the canonical `docs/knowledge/vocabulary.md` is Chinese and the tables are English (below), the truest single source is the **preset itself**: generate each entry's emitted-CSS column by running the token through `presetStandard`, so the docs can never drift from what the code actually emits. (Resolves open question #1 toward generation; the residual detail — how to enumerate the per-category token list that feeds the generator — is for `/spec`.)
- **Language: English.** The reference tables and Docs prose are English-facing, matching the gallery/demos. `vocabulary.md` stays the Chinese canonical list; the English tables are a generated surface, not a translation of it.
- **Exhaustive enumeration.** Tables list **every value**, not just the shape — every spacing step, every palette color/step, every keyword — the way the Tailwind docs do. (Resolves open question on granularity.) This makes the generated value sets (theme scales, palette) the real driver of table size, and means tables regenerate whenever those sets change.
- **Page model: one page per category.** Each rule category gets a single standalone Docs page (e.g. `spacings` → one page) holding that category's full table, sitting beside its v03 demo under `rules/<category>`. Not autodocs-per-story, not one giant reference page.
- **Source**: builds on [v03 · Rules Storybook Gallery](v03-rules-storybook-gallery.md) (the visual gallery this extends) and `docs/knowledge/vocabulary.md` (the canonical vocabulary list). Grounded in `docs/knowledge/language-architecture.md` (mechanism/vocabulary split) and the memory rules [[vocabulary-doc-required]], [[no-source-attribution]], [[prefer-static-rules]].

## Problem (why now)

The v03 gallery renders **representative examples** per rule category — enough to *see* what a utility does, but by design it does not enumerate every class and its emitted CSS. A user evaluating TeaCSS the way they'd read the Tailwind docs site — "show me every utility name and the exact property/value it produces" — has nowhere in Storybook to look. That exhaustive name → output mapping currently lives only in `docs/knowledge/vocabulary.md` (a long Chinese reference table), which is separate from the running Storybook site people actually browse.

So the gallery answers "what does this look like?" but not "what's the full list, and what CSS does each entry emit?" — the reference half of good utility-framework docs is missing from the published surface.

## Proposed direction (what / how-far)

Add a **documentation layer to Storybook via `@storybook/addon-docs`** that presents, per rule category, a Tailwind-style reference: a scannable table of **class name → emitted CSS property/value (→ short note)**, sitting alongside the existing visual gallery story. The gallery shows the live example; the docs page lists the full vocabulary for that category.

Direction, not implementation:

- **One docs page per rule category**, co-located with that category's existing story (so `rules/<category>` has both the live demo and its reference table). Authored as MDX so prose, tables, and live examples can mix.
- **The table is the exhaustive name → output reference** for that category — the thing the gallery deliberately left out. It mirrors the entries already catalogued in `docs/knowledge/vocabulary.md`.
- **Single source of truth, not a third copy.** `vocabulary.md` is already the canonical list; a hand-maintained MDX table would be a second (and the in-code rules a third) place to drift. The proposal must pick one source and derive the rest — see open questions.
- **Reuse, don't rebuild, the taxonomy.** Docs pages live under the same `rules/<category>` titles and `storySort` order established in v03; this is an additive docs layer, not a restructure.

## Scope

**In scope**

- Installing/enabling `@storybook/addon-docs` in `.storybook/main.ts` and wiring the Docs tab/pages.
- One reference docs page (MDX) per rule category, each containing the category's full class → emitted-CSS table, adjacent to the v03 story.
- A landing/intro Docs page (overview: colon syntax, `@cond`, `!important`, how to read the tables) — the "getting started" surface the gallery lacks.
- A small generation step that produces each category's table by running its tokens through `presetStandard` (the single source of truth), wired into the docs build.
- An authoring convention (extending `docs/operations/storybook-gallery.md`) for keeping a category's token list current when rules change.

**Out of scope**

- Changing any rule behavior, syntax, or emitted CSS (`@teacss/preset-standard`, `@teacss/core`).
- Replacing `docs/knowledge/vocabulary.md` — it stays the canonical list; the docs pages surface the same data in Storybook, they don't supersede it.
- Per-prop ArgTypes/controls tables (addon-docs' component-args feature) — these demos are presentational, not prop-driven; the value here is the vocabulary table, not React prop docs.
- `shortcuts` / `recipes` / `bases` reference pages (follow-up; same pattern once the rule pages exist).
- Search/versioned-docs infrastructure beyond what addon-docs provides out of the box.

## Rationale

The mechanism/vocabulary split makes the preset the single owner of utility names and outputs; a reference table is the textual expression of that vocabulary, and Storybook is where the audience already is (the v03 gallery). Pairing each category's live demo with its full table gives the same "example + exhaustive reference" structure that makes the Tailwind docs usable, without leaving the tool. Anchoring the tables to `docs/knowledge/vocabulary.md` honors [[vocabulary-doc-required]] (one canonical list) and avoids a drift-prone second catalogue; keeping the framing free of "ported from X" honors [[no-source-attribution]]. It's strictly additive to v03 — same taxonomy, same `storySort`, new Docs pages.

## Open questions

(Source of truth, language, granularity, and page model are resolved above.)

1. **Token-list enumeration for exhaustive tables.** With every value enumerated, generation needs, per category, the set of prefixes × the value sets they accept (e.g. `p`/`px`/`m`/… × every spacing-scale key; color prefixes × every palette `name-NN`). The value sets come from the theme/palette; the prefix→value-set mapping per category is the authored part. Curate that mapping by hand (the one thing kept in sync), or derive it from each rule definition? Curated is pragmatic; derived is more automatic but harder to make complete.
2. **MDX + the rsbuild/bun build.** `@storybook/addon-docs` adds MDX compilation to the build that v03's `docs:build` wrapper drives — confirm it doesn't reintroduce build-exit/resolution issues (the build currently runs under bun via `scripts/build-docs.mjs`).

## Handoff

Once accepted, `/spec` writes the reference-docs structure and acceptance criteria to `docs/specs/` (as `v04.*`) referencing this proposal — locking the source-of-truth decision, the page model, the per-category table contract, and the sync convention before any MDX is written.
