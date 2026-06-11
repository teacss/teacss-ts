# v03 · Rules Storybook Gallery

- **Status**: Draft
- **Source**: builds on `docs/knowledge/language-architecture.md` (mechanism/vocabulary split, layers), `docs/knowledge/vocabulary.md` + `docs/knowledge/vocabulary-coverage.md` (the entry inventory), and the memory rules [[vocabulary-doc-required]], [[no-source-attribution]], [[prefer-static-rules]].

## Problem (why now)

`@teacss/preset-standard` now covers the full standard CSS utility vocabulary (25 rule modules, hundreds of entries — see `docs/knowledge/vocabulary-coverage.md`), but there is **no rendered, browsable view** of what those utilities actually produce. The only artifacts are:

- the textual reference in `docs/knowledge/vocabulary.md` (name → output → notes), and
- a single example story (`stories/accessibility/screen-readers.stories.tsx`).

Meanwhile the Storybook harness is already fully scaffolded: rsbuild framework, `light`/`dark` theme switching, TeaCSS CSS injected via `index.css`, and a `storySort` in `.storybook/preview.tsx` that **already declares the intended taxonomy** (`bases → rules → shortcuts`, with a per-category order for `rules`). The structure exists; the content doesn't.

The cost of that gap: contributors and users can't *see* a utility before using it; visual regressions in generated CSS are invisible; and the documented vocabulary has no executable, eyeball-verifiable counterpart. The `storySort` config is aspirational with almost nothing behind it.

## Proposed direction (what / how-far)

Build a **systematic Storybook gallery that renders every preset-standard rule category**, organized under the taxonomy already declared in `storySort`. Each rule category gets a story (or small set of stories) that shows representative utilities from that category applied to live DOM, so the rendered effect, the class name, and ideally the emitted CSS are visible together and switchable across light/dark themes.

Direction, not implementation:

- **One coherent taxonomy.** Reuse the existing `rules/<category>/<name>` title convention and the `storySort` order already in `.storybook/preview.tsx`. Cover all 25 categories in `packages/preset-standard/src/rules/`, plus the `bases` group (colors, preflights, variables) the sort already anticipates.
- **Vocabulary is the source of truth, not a second copy.** The gallery demonstrates the *same* entries enumerated in `docs/knowledge/vocabulary.md`; it must not become a competing, drift-prone inventory. Decide one direction (generate stories from a shared entry list, or keep stories thin and link back to the vocabulary doc) so the two stay in sync — see open questions.
- **Each demo shows the utility honestly.** A demo renders the actual class on a real element and surfaces the class string (and, where useful, the generated declarations) so the story doubles as a visual contract, not just decoration.
- **Coverage is tracked.** The gallery's category coverage maps to `docs/knowledge/vocabulary-coverage.md`, so "what's shown" stays legible against "what exists."

## Scope

**In scope**

- Stories under `stories/` covering every rule category in `packages/preset-standard/src/rules/`, plus the `bases` group (colors / preflights / variables).
- A consistent, reusable demo component pattern (render element + visible class name) shared across categories.
- Light/dark coverage for categories where it's meaningful (reusing the existing `withThemeByClassName` decorator).
- Aligning the gallery taxonomy with the existing `storySort` (extending the order list if categories are missing).
- A short authoring note (in `docs/operations/` or alongside `stories/`) describing how to add a story when a new rule lands — so the gallery doesn't rot.

**Out of scope**

- Any change to rule behavior, syntax, or emitted CSS in `@teacss/preset-standard` or `@teacss/core`.
- Replacing or restructuring `docs/knowledge/vocabulary.md` — the gallery complements it, it does not supersede it.
- `shortcuts` / `recipes` galleries beyond what already exists (can be a follow-up; the `storySort` leaves room).
- Visual-regression *automation* (screenshot/CI diffing) — this proposal is about the gallery existing and being correct; automated visual testing is a separate decision.
- Publishing/hosting the built Storybook anywhere new.

## Rationale

The mechanism/vocabulary split in `docs/knowledge/language-architecture.md` makes the preset the single owner of utility names and values; a rendered gallery is the natural *visual* expression of that vocabulary, and it lives in `stories/` (tooling), not in core. The harness, theme wiring, and even the intended sort order already exist — this is filling declared structure, not inventing it. Grounding every demo in the entries already listed in `docs/knowledge/vocabulary.md` honors [[vocabulary-doc-required]] (the doc stays the canonical list) and avoids a second, drift-prone catalog. Keeping demos free of "ported from X" framing honors [[no-source-attribution]].

## Open questions

1. **Generated vs hand-authored stories.** With hundreds of entries, hand-writing one demo per entry is heavy and rot-prone. Should stories be *generated* from a shared machine-readable entry list (which could also back `docs/knowledge/vocabulary.md`), or hand-authored at the *category* level with a few representative utilities each? This is the central scoping fork.
2. **Granularity.** One story per category (a panel of representative utilities) vs one story per entry vs a hybrid (category overview + drill-in for complex families like colors, gradients, masks).
3. **Show emitted CSS?** Should each demo also render the generated declarations (a visual contract), or just the rendered element + class name? Surfacing CSS makes stories double as output snapshots but adds machinery.
4. **Coverage tracking home.** Does `docs/knowledge/vocabulary-coverage.md` gain a "story" column, or does the gallery get its own coverage index?
5. **`bases` group ownership.** Colors/preflights/variables are theme-level, not rule modules — confirm they belong in this gallery now or are deferred.

## Handoff

Once accepted, `/spec` writes the gallery's structure and acceptance criteria to `docs/specs/` (as `v03.*`) referencing this proposal, locking the taxonomy, the demo-component contract, and the coverage expectation before stories are written.
