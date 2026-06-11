# Plan · Rules Storybook Gallery

Source spec: [`docs/specs/v03.1-rules-storybook-gallery.md`](../specs/v03.1-rules-storybook-gallery.md) · Proposal: [`v03`](../proposals/v03-rules-storybook-gallery.md).

Hand-authored, per-category Storybook gallery for all 25 preset-standard rule modules. Element + class label only (no emitted CSS). Rules only (no `bases`). This plan is the transient breakdown consumed by `/build`; the task list is in [`todo.md`](todo.md).

## Approach

Each category is a **vertical slice**: a complete, renderable story group (demo component + thin story + `storySort` entry) that builds and renders error-free in light/dark before moving on. A small shared demo scaffold is established first so the 25 slices stay consistent and DRY without re-deriving layout each time.

## Dependency graph

```
Phase 0 (foundation)
  └─ shared demo scaffold (DemoCanvas/Section + class-label helper)
  └─ authoring note
  └─ storySort skeleton (all 25 category keys present)
        │  every category slice depends on the scaffold + its storySort slot
        ▼
Phase 1  pattern-validating, high-value simple categories  ──┐
Phase 2  visual categories                                   │ all independent
Phase 3  complex families + remainder                        │ of each other
                                                             ▼
Phase 4  final pass (build + click-through + theme), authoring-note check
```

- **Only Phase 0 is a hard dependency** for everything after it (the shared scaffold + storySort skeleton).
- Within Phases 1–3, every category slice is **independent** and can be done in any order / parallelized.
- Phase ordering is by *risk and pattern-validation value*, not technical dependency: Phase 1 proves the pattern on easy categories; complex families (gradients/masks) come after the pattern is settled.

## Phases & checkpoints

### Phase 0 — Foundation
Establish the shared demo scaffold and align the one existing story (`accessibility`) to it, so the pattern is proven before scaling.
- Shared `DemoCanvas` + `DemoSection` (inline-style scaffold + class-string label) under `stories/_shared/`.
- Authoring note (how to add a category story) — alongside `stories/` or in `docs/operations/`.
- `.storybook/preview.tsx` `storySort` `rules` order extended to list **all 25** category keys.
- Re-fit the existing `accessibility` demo onto the shared scaffold (no behavior change).

**Checkpoint 0:** `bun run build` green; `bun run docs:start` boots; `rules/accessibility` renders via the new scaffold in light + dark. Pattern locked before scaling.

### Phase 1 — Pattern-validating simple categories (7)
`spacings`, `sizing`, `layouts`, `flexbox`, `typography`, `texts`, `fonts`.

**Checkpoint 1:** all 7 render error-free; class labels match applied classes; storySort shows them in order. Confirm the scaffold scales cleanly; adjust the shared helper once here if needed (cheap now, expensive later).

### Phase 2 — Visual categories (8)
`backgrounds`, `borders`, `effects`, `shadow`, `filters`, `transforms`, `transitions`, `animations`.

**Checkpoint 2:** all render; motion categories (`transitions`, `animations`, `transforms`) visibly animate/transform; light/dark unaffected.

### Phase 3 — Complex families + remainder (9)
`background-gradients`, `mask-gradients`, `masks`, `interactivity`, `scroll`, `svg`, `tables`, `optimization`, `variable`.

**Checkpoint 3:** gradient/mask families render their representative shapes; `variable` shows a `$name:value` definition + reference; all error-free.

### Phase 4 — Final pass
Full `bun run build`, click through every `rules/*` group in `bun run docs:start` (light + dark), confirm authoring note is accurate, update spec acceptance checkboxes, flip spec `status: draft → implemented`.

**Checkpoint 4 (final):** all 25 categories present and rendering; build green; acceptance criteria in the spec satisfied.

## Per-task contract (applies to every category slice)

- Create `stories/<category>/<Category>Demo.tsx` (presentational, inline-style scaffold via shared helper, **real colon-syntax classes** on real elements) and `stories/<category>/<category>.stories.tsx` (thin `Meta` `title: "rules/<category>/<name>"` + `Basic` story).
- Demonstrate a **representative curated subset** of the category's vocabulary (see `todo.md` for the per-category hint), not every entry.
- Label each demonstrated utility with its class string. No emitted-CSS panel.
- Use only classes that exist in the preset (cross-check `docs/knowledge/vocabulary.md`); invent nothing.
- Ensure the category appears in `storySort`.

**Per-task verification:** `bun run build` compiles the new story; `bun run docs:start` renders it without console errors in light + dark; the applied class visibly takes effect and matches its label.

## Risks

- **Family blow-up** (colors/gradients/masks tempt exhaustive enumeration) → enforce "representative subset", not full coverage; coverage of *every entry* is explicitly out of scope.
- **Scaffold churn** → lock the shared helper at Checkpoint 1; avoid changing it during Phases 2–3.
- **Invented classes** → every demoed class must trace to `docs/knowledge/vocabulary.md`.

## Out of scope (from spec)

Rule/syntax/CSS changes; emitted-CSS panels; `bases` group; generation tooling; visual-regression automation; new commands or hosting.
