# Todo · Rules Storybook Gallery

Spec: [`v03.1`](../specs/v03.1-rules-storybook-gallery.md) · Plan: [`plan.md`](plan.md). Check off as `/build` lands each slice.

Per-slice done = component + thin story + `storySort` entry + `bun run build` green + renders error-free (light/dark) + class labels match.

## Phase 0 — Foundation
- [x] **0.1 Shared scaffold** — `stories/_shared/` `DemoCanvas` + `DemoSection` (inline-style frame + class-string label). *Verify:* importable, type-checks.
- [x] **0.2 Authoring note** — short "how to add a category story" doc (alongside `stories/` or `docs/operations/`). *Verify:* steps match the actual pattern.
- [x] **0.3 storySort skeleton** — extend `.storybook/preview.tsx` `rules` order with all 25 category keys. *Verify:* boots; no sort warnings.
- [x] **0.4 Align accessibility** — re-fit existing `accessibility` demo onto the shared scaffold. *Verify:* `rules/accessibility` renders unchanged in light + dark.
- [x] **Checkpoint 0** — build green; pattern locked.

## Phase 1 — Simple categories (pattern validation)
- [x] **1.1 spacings** — `p:4`, `px:6`, `m:2`, `m:-4`, `space-y:4`.
- [x] **1.2 sizing** — `w:40`, `h:24`, `min-w`, `max-w`, `size:10`, `aspect`.
- [x] **1.3 layouts** — `d:flex`/`block`/`grid`, `relative`/`absolute`, `z`, `overflow`, `float`, `inset`, `object`.
- [x] **1.4 flexbox** — `flex`, `flex-row`/`flex-column`, `justify-c`, `align-i`, `gap`, `grid-columns`, `order`.
- [x] **1.5 typography** — `line-h`, `line-c`, `list-style`, `lsp`, `white-space`, `align`, `hyphens`.
- [x] **1.6 texts** — `text:center`, `text:uppercase`, `text:white`, `decoration`, `text-indent`, text-wrap.
- [x] **1.7 fonts** — `fsz`, `fwt`, `ffm`, `fsy`, `fsr`.
- [x] **Checkpoint 1** — all 7 render; scaffold scales; lock shared helper.

## Phase 2 — Visual categories
- [x] **2.1 backgrounds** — `bg:red-06`, `bg:center`, `bg-repeat`, `bg-size`, `bg-clip`, `bg-image`.
- [x] **2.2 borders** — `border`, `rounded`, `border-color`, `outline`, `divide-x`.
- [x] **2.3 effects** — `op` (opacity), `mix-blend`.
- [x] **2.4 shadow** — `shadow`, `ring`, `inset-shadow`, `text-shadow`.
- [x] **2.5 filters** — `blur`, `brightness`, `contrast`, `grayscale`, `drop-shadow`, `backdrop-filter`.
- [x] **2.6 transforms** — `translate`, `rotate`, `scale`, `skew`, `perspective`, `transform-origin`.
- [x] **2.7 transitions** — `transition`, `duration`, `delay`, `timing`, `property`.
- [x] **2.8 animations** — `animation`, `animation-name`, `animation-duration`, `animation-direction`.
- [x] **Checkpoint 2** — all render; motion categories visibly move; light/dark intact.

## Phase 3 — Complex families + remainder
- [x] **3.1 background-gradients** — `bg-linear`, `bg-radial`, `bg-conic`, `bg-from`/`bg-via`/`bg-to`.
- [x] **3.2 mask-gradients** — `mask-linear`, `mask-radial`, `mask-conic`, `mask-t`/`r`/`b`/`l`, `mask-x`/`y`.
- [x] **3.3 masks** — `clip-path`, `mask-clip`, `mask-image`, `mask-size`, `mask-position`.
- [x] **3.4 interactivity** — `cursor`, `appearance`, `accent`, `caret`, `user-select`, `pointer-events`, `resize`.
- [x] **3.5 scroll** — `scroll`, `overscroll`, `snap-type`, `snap-align`, `scroll-m`, `scrollbar`.
- [x] **3.6 svg** — `fill`, `stroke`, `stroke-width`, `stroke-dasharray`, `fill-rule`.
- [x] **3.7 tables** — `border-collapse`, `table-layout`, `caption-side`, `bsp`.
- [x] **3.8 optimization** — `will-change`, `contain`, `text-rendering`, `image-rendering`.
- [x] **3.9 variable** — `$name:value` definition + reference.
- [x] **Checkpoint 3** — gradient/mask shapes render; `variable` shows def + reference.

## Phase 4 — Final pass
- [x] **4.1** Full `bun run build` green with all 25 stories.
- [x] **4.2** Click through every `rules/*` group in `bun run docs:start`, light + dark, no console errors.
- [x] **4.3** Authoring note accurate; tick spec acceptance criteria.
- [x] **4.4** Flip spec frontmatter `status: draft → implemented`.
- [x] **Checkpoint 4 (final)** — 25 categories present, build green, spec criteria satisfied.

> Per-category subsets are **representative**, not exhaustive. Every demoed class must exist in [`docs/knowledge/vocabulary.md`](../knowledge/vocabulary.md) — invent nothing.
