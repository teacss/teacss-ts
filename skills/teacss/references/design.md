# Design Decisions

Standard already encodes the ladders: role-based color steps, index-aligned
type scales, a pixel radius scale, six elevation levels, and named easings.
Design by choosing a position on a ladder instead of inventing a value.

Match the project first — its neutral family, rhythm, radius, and motion
language. Apply a rule here where the project has no answer, or where its
answer contradicts itself. Confirm every unfamiliar prefix in the
[property reference](properties/index.md); an unmatched token emits nothing.

Work in this order, because a later pass cannot repair an earlier one: layout,
type, color, surface, motion, accessibility.

## Principles

1. Choose a role band, then a step inside it. Never jump bands for a state.
2. Use one index across `font-size:`, `line-height:`, and `letter-spacing:`.
3. Keep nested radii concentric: outer = inner + padding.
4. Treat elevation as one ladder; one level per layer.
5. Put the gap on the container; keep intra-group space smaller than
   inter-group space.
6. Transition state, animate arrival, and name the properties that change.
7. Define rest, `@hover`, `@active`, `@focus-visible`, and `@disabled` for
   every interactive element.
8. Make focus visible; never remove a ring without replacing it.
9. Size targets for the pointer: `min-h:11 min-w:11` is 44px.
10. Build hierarchy from palette steps, not from `opacity:`.
11. Answer the environment — motion, contrast, transparency, forced colors,
    pointer — not only the viewport width.
12. Name repetition: `@shortcut` for a shared fragment, `recipe` for a
    component's variants.

## Color

Decide the depth of each plane first; one neutral family carries the stack.
See [families and roles](standard.md#colors) for the full palette.

| Plane | Background | Border | Text |
| --- | --- | --- | --- |
| Page | `bg-color:gray-100` | — | `text-color:gray-950` |
| Card or panel | `bg-color:gray-150` | `border-color:gray-500` | `text-color:gray-950` |
| Control | `bg-color:gray-200` | `border-color:gray-600` | `text-color:gray-950` |
| Secondary text | — | — | `text-color:gray-900` |

States move along a band, never across one:

| Element | Rest | Hover | Active or selected |
| --- | --- | --- | --- |
| Subtle button | `bg-color:gray-200` | `bg-color:gray-300@hover` | `bg-color:gray-400@active` |
| Solid button | `bg-color:iris-800` | `bg-color:iris-850@hover` | `bg-color:iris-850@active` |
| Border | `border-color:gray-500` | `border-color:gray-600@hover` | `border-color:iris-800@focus-within` |
| Ghost row | `bg-color:transparent` | `bg-color:gray-200@hover` | `bg-color:gray-300@aria-selected` |

Status keeps the conventional families, as a subtle surface plus readable
text rather than tinted text alone: danger `bg-color:red-200`
`text-color:red-950`, success `green`, warning `amber`, info `blue`. Solid
`800`/`850` fills take `text-color:white`, except the bright families `sky`,
`mint`, `lime`, `yellow`, and `amber`, which need their own `950` step.

- **Disabled**: `bg-color:gray-200 text-color:gray-900 cursor:not-allowed@disabled`.
  A blanket `opacity:50` fades borders and icons unpredictably.
- **Scrim**: `bg-color:black/50`. Literal colors do not flip, which is what a
  scrim wants.
- **Glass**: `bg-color:gray-150/80 backdrop-blur:2x`, with
  `bg-color:gray-150@transparency-reduce backdrop-blur:none@transparency-reduce`.
- **Accents**: one ring color application-wide (`outline-color:iris-800`),
  plus `accent-color:` and `caret-color:` on native controls.
- **Categorical data**: separate by hue (`iris-800`, `jade-800`, `amber-800`,
  `crimson-800`), not by lightness.

Dark mode needs no class changes: the variables flip. Never write a step swap
such as `bg-color:gray-100 bg-color:gray-900@dark`. Reserve literals for what
must stay fixed, and check elevation — black-based shadows vanish on dark
surfaces, so add a border or raise the surface step. Register a brand family
with `@custom` (and `@custom dark`) before use, including every step the
interface needs.

## Typography

The three scales are index-aligned, and tracking tightens as size grows:

| Step | `1x` | `2x` | `3x` | `4x` | `5x` | `6x` | `7x` | `8x` | `9x` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font-size` (rem) | .75 | .875 | 1 | 1.125 | 1.25 | 1.5 | 1.75 | 2.25 | 3.75 |
| `line-height` (rem) | 1 | 1.25 | 1.5 | 1.625 | 1.75 | 1.875 | 2.25 | 2.5 | 3.75 |

| Role | Tokens |
| --- | --- |
| Page title | `font-size:8x line-height:8x letter-spacing:8x font-weight:6x` |
| Section title | `font-size:6x line-height:6x letter-spacing:6x font-weight:6x` |
| Card title | `font-size:4x line-height:4x font-weight:6x` |
| Body | `font-size:3x line-height:3x` |
| Label | `font-size:2x line-height:2x font-weight:5x` |
| Caption | `font-size:1x line-height:1x text-color:gray-900` |

- Weight carries emphasis inside a role: `4x` normal, `5x` UI emphasis, `6x`
  headings. `7x` at body size reads as shouting.
- Heading level is semantic. Keep the correct element and apply
  `reset-heading` plus role tokens when the visual size differs.
- Constrain running text: `max-w:[65ch]`. Use `text-wrap:balance` on
  headings, `text-wrap:pretty` on paragraphs, `overflow-wrap:break-word` for
  URLs and IDs.
- `truncate` needs constrained inline space — inside a flex child also set
  `min-w:0`. `line-clamp:2` is the multi-line form. Truncated text must be
  reachable another way.
- `font-variant-numeric:tabular-nums` for aligned or live numbers;
  `slashed-zero` for identifiers.
- Uppercase labels need `letter-spacing:wide`. Keep text inputs at
  `font-size:3x` so iOS does not zoom on focus. `font-size:1x` is the floor
  for UI text.
- Theme families are `sans`, `classic` (serif), and `mono`. Register an
  application face as `--font-family-<name>` rather than inlining a stack.

## Surfaces

Radius is in pixels and one spacing unit is 4px, so nested corners resolve
exactly — **outer = inner + padding**:

| Token | `1x` | `2x` | `3x` | `4x` | `5x` | `6x` | `7x` | `8x` | `9x` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rd` (px) | 3 | 4 | 6 | 8 | 12 | 16 | 20 | 24 | 32 |

`rd:4x` inside `p:2` wants `rd:6x`; inside `p:3` it wants `rd:7x`; inside
`p:4` it wants `rd:8x`. Pick one base radius per application. `rd:full` is
for pills, avatars, and circular buttons only; square any edge that meets a
viewport or parent edge. Clipping a child to the parent corner needs
`overflow:hidden` on the parent.

| Level | Use |
| --- | --- |
| `shadow:px` | Hairline that must not affect layout |
| `shadow:1x` | Resting control |
| `shadow:2x` | Card or panel |
| `shadow:3x` | Raised card, hover of `2x` |
| `shadow:4x` | Popover, dropdown, tooltip |
| `shadow:5x` – `6x` | Dialog, drawer, overlay surface |

One level per layer and one step of change on hover
(`shadow:2x shadow:3x@hover`). Higher elevation must sit above what opened
it. `shadow:`, `inset-shadow:`, and the shadow-outline slots compose into one
`box-shadow`, so a ring and an elevation coexist:
`shadow-outline-width:2 shadow-outline-color:iris-800/40`. Use
`inset-shadow:1x` for pressed states.

Borders carry structure and state; shadows carry depth. Step the border color
on hover rather than its width, which would shift layout. Use
`divide-y divide-color:gray-500` for list rows.

Images need a hairline in pure black or white — a tinted neutral reads as
dirt on the edge, and literal colors do not flip, so this is one of the few
correct `@dark` overrides:

```html
<img class="rd:5x aspect-ratio:video object-fit:cover w:full
            shadow-outline-width:1 shadow-outline-color:black/10
            shadow-outline-color:white/10@dark" />
```

`skeleton` supplies a loading placeholder's visuals only — keep its box the
size of the real content and announce loading in markup.

## Layout

```html
<div class="vstack gap:4">
  <header class="hstack gap:2 justify-content:space-between">...</header>
</div>
```

`hstack`, `vstack`, `centered`, and `inline-centered` cover most structure;
use `align-items:baseline` when mixed type sizes share a row, and grid when
items must align across rows:
`d:grid grid-columns:[repeat(auto-fit,_minmax(16rem,_1fr))] gap:4`.

| Relationship | Gap |
| --- | --- |
| Label to control | `gap:1` |
| Icon to text | `gap:2` |
| Fields, blocks in a card | `gap:4` |
| Cards in a list | `gap:4` – `gap:5x` |
| Page sections | `gap:6x` – `gap:8x` |

Prefer `gap:` over child margins, which collapse and double up. A page shell
is `w:full max-w:6c m-x:auto p-x:4 p-x:6@md`; the `1c…9c` scale sizes those
caps and is unrelated to breakpoints.

Write the narrow layout bare and add wider overrides — `@sm` means 768px and
wider, not "small". Change layout where content breaks, not at every named
step. For components, prefer container queries so a card behaves the same in
a sidebar and a page:

```html
<section class="container-type:inline-size">
  <article class="vstack gap:2 hstack@container-md gap:4@container-md">...</article>
</section>
```

- Use logical directions (`p-s:4`, `m-s:auto`, `i-s:0`, `rd-ss:4x`) so
  right-to-left works without a second layout. Reserve `@rtl` for content
  that must mirror, such as `scale-x:-100@rtl` on a directional icon.
- Position with `pos:sticky i-u:0 z-index:10`; the bare position keywords are
  not utilities. Keep a small documented set of z-index levels.
- A scroll pane needs `overflow-y:auto` plus `min-h:0` inside a flex parent;
  modals and drawers need `overscroll-behavior:contain`. Full-bleed surfaces
  respect `p-b:[env(safe-area-inset-bottom)]`.
- Three utilities fix most flex bugs: `flex-shrink:0` to hold a size,
  `min-w:0` to let text truncate, `flex-grow:1` to absorb slack.

## Motion

State changes use transitions, which interrupt cleanly; keyframes are for
elements that arrive or leave once. Name the properties — `transition:full`
and `transition-property:all` sweep in work you did not intend.
`transition-property:` accepts `colors`, `opacity`, `shadow`, `transform`, or
an exact list such as `[opacity,_scale]`.

| Duration | Use | Timing | Use |
| --- | --- | --- | --- |
| `75` – `100` | Micro-feedback | `decelerate` | Entering, expanding |
| `150` | Default state change | `accelerate` | Exiting, dismissing |
| `200` – `300` | Small element enter or exit | `smooth` | State that stays |
| `300` – `400` | Dialog, drawer, sheet | `tooltip` | Overlays that snap |

Bare numbers are milliseconds; above `400` an interface feels slow. `linear`
is for continuous motion only. Never use `ease-in` for something entering.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate
            animation-fill:both animation:none@motion-reduce">...</div>
```

The `@starting` condition transitions an element in from its pre-insertion
state without a keyframe: `opacity:0@starting translate-y:1@starting`. Exits
are shorter and softer than entrances — a small `translate-y:1`, not a height
collapse. Stagger (`animation-delay:100`) only a staged, infrequent entrance.

- Press: `scale:96@active transition-property:transform transition-duration:75`.
  Below `scale:95` reads as a bounce.
- Animate `translate-*`, `scale:`, `opacity:`, and `filter:` only; animating
  size or insets forces layout every frame.
- No custom motion on high-frequency interactions, and one moving property
  per interaction.
- `will-change:transform` is a targeted fix for first-frame stutter, not a
  default.
- Every animation needs a `@motion-reduce` answer and a static cue — motion
  is never the only channel.

## Accessibility

```html
<button class="outline-width:2@focus-visible outline-offset:2 outline-color:iris-800">
  Save
</button>
```

- Use `@focus-visible` so keyboard users always see a ring and pointer users
  do not. When the ring must not affect layout, use
  `shadow-outline-width:2@focus-visible`. Composite widgets show focus with
  `@focus-within` or `@in-focus`.
- Focus order follows DOM order; reordering visually without reordering the
  DOM scatters the tab sequence.
- Targets reach 44px (`min-h:11 min-w:11`), grown with padding or
  `min-w:11@pointer-coarse`, with `gap:2` between neighbours.
- Never carry meaning in hue alone, and never build hierarchy with `opacity:`.
  Raise borders, text, and rings under `@contrast-more`; keep structure
  visible under `@forced-colors` with `border-width:1@forced-colors`.
- Labels are visible; placeholders are hints (`@::placeholder`). Validate with
  `@user-invalid`, not `@invalid`, so errors wait until the user has
  finished, and let a sibling react through `@peer-user-invalid`.
- Reset profiles clear native controls (`reset-input`, `reset-textarea`,
  `reset-select`, `reset-checkbox`, `reset-radio`, `reset-button`); every
  state, including focus, must then be redrawn. `field-sizing:content` grows a
  textarea with its content.
- A `disabled` control leaves the tab order — prefer `aria-disabled` when the
  reason matters, styled with `opacity:60@aria-disabled cursor:not-allowed@aria-disabled`,
  and keep it readable. `interactivity:inert` removes a subtree behind a modal.
- `sr:only` keeps content announced but unseen; `sr:only sr:visible@focus` is
  the skip link.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| `scale:1.05` for a hover zoom | `scale:105` — scale values are percentages |
| `bg-color:gray-100 bg-color:gray-900@dark` | Drop it; palette steps already flip |
| `transition:full` on a control | Name the properties |
| A border used only for depth | `shadow:2x`; keep borders structural |
| Equal `rd:` on a card and its inner button | Make them concentric |
| `outline-style:none` on a focusable control | Replace it with a `@focus-visible` ring |
| `opacity:50` for secondary text | Step down the palette |
| `line-height:6` meaning "spacing 6" | It is the multiplier `6`; use `line-height:6x` |
| Mixed `gray` and `slate` surfaces | One neutral family per application |
| Literal `[#hex]` on an adaptive surface | Palette steps or a `@custom` family |
| Entrance animation replayed on hover | Instant feedback, or a transition under `150` |

## Reviewing

Stay read-only, cite `path/to/file:line`, and consolidate one root cause into
one row of a table with **Severity**, **Location**, **Before**, **After**, and
**Why**. `HIGH` blocks or misleads (unreachable control, invisible focus,
unreadable contrast, a systemic repeat); `MEDIUM` harms comprehension or
consistency; `LOW` is isolated polish. List what you verified, including the
tokens you confirmed, and end with `Block`, `Needs changes`, or `Approve`.

Complete component blueprints live in [patterns](patterns.md).
