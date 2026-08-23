# Implement Design Decisions

Use the [skill routing](../SKILL.md#route-interface-decisions) to select the
owner for interface judgment. This reference translates an approved direction
into valid Standard tokens; it does not replace project conventions or the
owning design skill.

Standard encodes the ladders — role-based color steps, index-aligned type
scales, a pixel radius scale, six elevation levels, named easings. Choose a
position on a ladder instead of inventing a value, and match the project's
existing family, rhythm, and radius first.

## Color

One neutral family carries every surface, border, and body text
([families and roles](standard.md#colors)).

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

- Status uses a subtle surface plus readable text, not tinted text alone:
  danger `bg-color:red-200 text-color:red-950`, success `green`, warning
  `amber`, info `blue`.
- Solid `800`/`850` fills take `text-color:white`; the bright families `sky`,
  `mint`, `lime`, `yellow`, and `amber` need their own `950` step instead.
- Build hierarchy from steps, not `opacity:`, which fades borders and icons
  unpredictably and hides whatever is behind the element.
- Disabled: `bg-color:gray-200 text-color:gray-900 cursor:not-allowed@disabled`.
- Scrim: `bg-color:black/50` — literals never flip, which is what a scrim wants.
- Glass: `bg-color:gray-150/80 backdrop-blur:2x`, plus
  `bg-color:gray-150@transparency-reduce backdrop-blur:none@transparency-reduce`.
- One ring color application-wide (`outline-color:iris-800`); native controls
  also take `accent-color:` and `caret-color:`.
- Categorical data separates by hue (`iris-800`, `jade-800`, `amber-800`,
  `crimson-800`), not by lightness.

Dark mode needs no class changes: the variables flip. Never write a step swap
such as `bg-color:gray-100 bg-color:gray-900@dark`. Black-based shadows vanish
on dark surfaces — add a border or raise the surface step. Register a brand
family with `@custom` and `@custom dark` before use, including every step used.

## Typography

The scales are index-aligned, and tracking tightens as size grows, so use one
index across `font-size:`, `line-height:`, and `letter-spacing:`.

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
- Heading level is semantic; when the visual size differs, keep the element
  and apply `reset-heading` plus role tokens.
- Running text takes `max-w:[65ch]`, headings `text-wrap:balance`, paragraphs
  `text-wrap:pretty`, URLs and IDs `overflow-wrap:break-word`.
- `truncate` needs constrained inline space — inside a flex child also set
  `min-w:0`; `line-clamp:2` is the multi-line form. Truncated text must stay
  reachable another way.
- `font-variant-numeric:tabular-nums` for aligned or live numbers,
  `slashed-zero` for identifiers, `letter-spacing:wide` for uppercase labels.
- Text inputs stay at `font-size:3x` so iOS does not zoom on focus;
  `font-size:1x` is the floor for UI text.
- Theme families are `sans`, `classic` (serif), and `mono`. Register an
  application face as `--font-family-<name>` rather than inlining a stack.

## Surfaces

Radius is in pixels (`1x` 3, `2x` 4, `3x` 6, `4x` 8, `5x` 12, `6x` 16,
`7x` 20, `8x` 24, `9x` 32) and one spacing unit is 4px, so nested corners
resolve exactly — **outer = inner + padding**. An `rd:4x` control wants
`rd:6x` inside `p:2`, `rd:7x` inside `p:3`, `rd:8x` inside `p:4`.

- One base radius per application. A circle or avatar takes `rd:100%`; a
  pill needs a radius larger than its own box (`rd:9999px`), because `100%`
  on a wide box draws an ellipse. Square any edge meeting a viewport or
  parent edge.
  Clipping a child to the parent corner needs `overflow:hidden` above it.

| Level | Use |
| --- | --- |
| `shadow:px` | Hairline that must not affect layout |
| `shadow:1x` | Resting control |
| `shadow:2x` | Card or panel |
| `shadow:3x` | Raised card, hover of `2x` |
| `shadow:4x` | Popover, dropdown, tooltip |
| `shadow:5x` – `6x` | Dialog, drawer, overlay surface |

- One level per layer, one step of change on hover
  (`shadow:2x shadow:3x@hover`); higher elevation sits above what opened it.
- `shadow:`, `inset-shadow:`, and the shadow-outline slots compose into one
  `box-shadow`, so a ring and an elevation coexist:
  `shadow-outline-width:2 shadow-outline-color:iris-800/40`. `inset-shadow:1x`
  marks a pressed state.
- Borders carry structure and state, shadows carry depth. Step a border's
  color on hover, never its width, which would shift layout. List rows use
  `divide-y divide-color:gray-500`.
- Images need a pure black or white hairline — a tinted neutral reads as dirt
  on the edge — and literals do not flip, so this is a correct `@dark`
  override:

```html
<img class="rd:5x aspect-ratio:video object-fit:cover w:100%
            shadow-outline-width:1 shadow-outline-color:black/10
            shadow-outline-color:white/10@dark" />
```

- `skeleton` is visuals only: keep its box the size of the real content and
  announce loading in markup.

## Layout

`hstack`, `vstack`, `centered`, and `inline-centered` cover most structure.
Use `align-items:baseline` when mixed type sizes share a row, and grid when
items align across rows:
`d:grid grid-columns:[repeat(auto-fit,_minmax(16rem,_1fr))] gap:4`.

| Relationship | Gap |
| --- | --- |
| Label to control | `gap:1` |
| Icon to text | `gap:2` |
| Fields, blocks in a card | `gap:4` |
| Cards in a list | `gap:4` – `gap:5x` |
| Page sections | `gap:6x` – `gap:8x` |

- Space inside a group stays visibly smaller than space between groups, and
  the gap belongs to the container — child margins collapse and double up.
- Page shell: `w:100% max-w:6c m-x:auto p-x:4 p-x:6@md`. The `1c…9c` scale
  sizes those caps and is unrelated to breakpoints.
- Write the narrow layout bare and add wider overrides. `@sm` means 768px and
  wider, not "small". Change layout where content breaks, not at every step.
- Components prefer container queries, so a card behaves the same in a sidebar
  and a page:

```html
<section class="container-type:inline-size">
  <article class="vstack gap:2 hstack@container-md gap:4@container-md">...</article>
</section>
```

- Logical directions (`p-s:4`, `m-s:auto`, `i-s:0`, `rd-ss:4x`) make
  right-to-left work without a second layout; reserve `@rtl` for content that
  must mirror, such as `scale-x:-100@rtl` on a directional icon.
- Position with `pos:sticky i-u:0 z-index:10`; bare position keywords are not
  utilities. Keep a small documented set of z-index levels.
- A scroll pane needs `overflow-y:auto` plus `min-h:0` inside a flex parent;
  modals need `overscroll-behavior:contain`. Full-bleed surfaces respect
  `p-b:[env(safe-area-inset-bottom)]`.
- `flex-shrink:0` holds a size, `min-w:0` lets text truncate, `flex-grow:1`
  absorbs slack.

## Motion

Transitions handle state changes because they interrupt cleanly; keyframes
are for elements that arrive or leave once. Name the properties —
`transition-all` and `transition-property:all` sweep in unintended work.
`transition-property:` takes `colors`, `opacity`, `shadow`, `transform`, or an
exact list such as `[opacity,_scale]`.

| Duration | Use | Timing | Use |
| --- | --- | --- | --- |
| `75` – `100` | Micro-feedback | `decelerate` | Entering, expanding |
| `150` | Default state change | `accelerate` | Exiting, dismissing |
| `200` – `300` | Small element enter or exit | `smooth` | State that stays |
| `300` – `400` | Dialog, drawer, sheet | `tooltip` | Overlays that snap |

Bare numbers are milliseconds; above `400` an interface feels slow. `linear`
is for continuous motion only, and `ease-in` never fits something entering.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate
            animation-fill:both animation:none@motion-reduce">...</div>
```

- `@starting` transitions an element in from its pre-insertion state without a
  keyframe: `opacity:0@starting translate-y:1@starting`.
- Exits are shorter and softer than entrances — a small `translate-y:1`, not a
  height collapse. Stagger (`animation-delay:100`) only a staged, infrequent
  entrance.
- Press: `scale:96@active transition-property:transform transition-duration:75`;
  below `scale:95` reads as a bounce.
- Animate `translate-*`, `scale:`, `opacity:`, and `filter:` only — size and
  inset changes force layout every frame. One moving property per interaction,
  and no custom motion on high-frequency interactions.
- `will-change:transform` fixes first-frame stutter; it is not a default.
- Every animation needs a `@motion-reduce` answer and a static cue, because
  motion is never the only channel.

## Accessibility

Every interactive element defines rest, `@hover`, `@active`,
`@focus-visible`, and `@disabled`.

```html
<button class="outline-width:2@focus-visible outline-offset:2 outline-color:iris-800">
  Save
</button>
```

- `@focus-visible` shows the ring to keyboard users and not to pointer users;
  never remove a ring without replacing it. Use
  `shadow-outline-width:2@focus-visible` when it must not affect layout, and
  `@focus-within` or `@in-focus` for composite widgets.
- Focus order follows DOM order; visual reordering alone scatters the tab
  sequence.
- Targets reach 44px (`min-h:11 min-w:11`), grown with padding or
  `min-w:11@pointer-coarse`, with `gap:2` between neighbours.
- Meaning never rides on hue alone. Raise borders, text, and rings under
  `@contrast-more`; keep structure visible with `border-width:1@forced-colors`.
- Labels are visible, placeholders are hints (`@::placeholder`). Validate with
  `@user-invalid`, not `@invalid`, and let siblings react through
  `@peer-user-invalid`.
- Reset profiles clear native controls, after which every state including
  focus must be redrawn. `field-sizing:content` grows a textarea with content.
- `disabled` leaves the tab order — prefer `aria-disabled` when the reason
  matters, styled `opacity:60@aria-disabled cursor:not-allowed@aria-disabled`
  and still readable. `interactivity:inert` removes a subtree behind a modal.
- `sr-only` keeps content announced but unseen; `sr-only sr-visible@focus` is
  the skip link.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| `scale:1.05` for a hover zoom | `scale:105` — scale values are percentages |
| `bg-color:gray-100 bg-color:gray-900@dark` | Drop it; palette steps already flip |
| `transition-all` on a control | Name the properties |
| A border used only for depth | `shadow:2x`; keep borders structural |
| Equal `rd:` on a card and its inner button | Make them concentric |
| `outline-style:none` on a focusable control | Replace it with a `@focus-visible` ring |
| `opacity:50` for secondary text | Step down the palette |
| `line-height:6` meaning "spacing 6" | It is the multiplier `6`; use `line-height:6x` |
| Mixed `gray` and `slate` surfaces | One neutral family per application |
| Literal `[#hex]` on an adaptive surface | Palette steps or a `@custom` family |
| Entrance animation replayed on hover | Instant feedback, or a transition under `150` |
| A repeated utility fragment copied per element | `@shortcut` it, or use a `recipe` |

## Reviewing

Stay read-only, cite `path/to/file:line`, and give one row per root cause with
**Severity**, **Location**, **Before**, **After**, and **Why**. `HIGH` blocks
or misleads — unreachable control, invisible focus, unreadable contrast, a
systemic repeat; `MEDIUM` harms comprehension or consistency; `LOW` is
isolated polish. List what you verified, then end with `Block`,
`Needs changes`, or `Approve`.

Component blueprints: [patterns](patterns.md).
