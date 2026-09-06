# Implement Design Decisions

Use the [skill routing](../SKILL.md#route-interface-decisions) to select the
owner for interface judgment. This reference translates an approved direction
into valid Standard tokens; it does not replace project conventions or the
owning design skill.

The examples use Standard defaults, not mandatory design choices. Preserve the
project's tokens and interaction model. See [Standard](standard.md#values) for
numeric units and scales; verify computed geometry after theme overrides.

## Color

Use the project's semantic colors; the following is a neutral-family example
([families and roles](standard.md#colors)). Tokens are not contrast certificates:
measure the rendered text, controls and focus indicators on their actual layers.

| Plane | Background | Border | Text |
| --- | --- | --- | --- |
| Page | `bg-color:gray-100` | — | `text-color:gray-950` |
| Card or panel | `bg-color:gray-150` | `border-color:gray-500` | `text-color:gray-950` |
| Control | `bg-color:gray-200` | `border-color:gray-600` | `text-color:gray-950` |
| Secondary text | — | — | `text-color:gray-900` |

States use suffix conditions, for example `bg-color:gray-200
bg-color:gray-300@hover bg-color:gray-400@active`.

- A status can pair `bg-color:red-200 text-color:red-950` with explicit text;
  color alone does not convey its meaning.
- Solid `800`/`850` fills take `text-color:white`; the bright families `sky`,
  `mint`, `lime`, `yellow`, and `amber` need their own `950` step instead.
- Prefer explicit text colors to parent opacity, which composites the whole
  subtree, including icons and borders.
- Scrim: `bg-color:black/50` — literals never flip, which is what a scrim wants.
- Glass: `bg-color:gray-150/80 backdrop-blur:2x`, plus
  `bg-color:gray-150@transparency-reduce backdrop-blur:none@transparency-reduce`.

Standard palette steps adapt through variables; do not invert their numbers
with `@dark`. Custom families need both `@custom` and `@custom dark` values.

## Typography

Standard's default type scales are index-aligned: body text might use
`font-size:3x line-height:3x`, a heading `font-size:6x line-height:6x
letter-spacing:6x font-weight:6x`. Preserve the application's scale and test
actual content; named line heights are lengths, bare numbers are multipliers.

- Heading level is semantic. Standard preflight resets default heading
  presentation; apply visual tokens without changing the heading's role.
- Running text takes `max-w:[65ch]`, headings `text-wrap:balance`, paragraphs
  `text-wrap:pretty`. Use `overflow-wrap:anywhere` for long IDs in shrinkable
  layouts: unlike `break-word`, it also reduces min-content width.
- One-line truncation needs `overflow:hidden text-overflow:ellipsis
  white-space:nowrap` plus constrained inline space; inside a flex child also
  set `min-w:0`. `line-clamp:2` is the multi-line form. Truncated text must stay
  reachable another way.
- `font-variant-numeric:tabular-nums` for aligned or live numbers,
  `slashed-zero` for identifiers, `letter-spacing:wide` for uppercase labels.
- Theme families are `sans`, `classic` (serif), and `mono`. Register an
  application face as `--font-family-<name>` rather than inlining a stack.

## Surfaces

For concentric corners with a uniform inset, **outer = inner + padding**.
At the default 16px root and radius factor 1, `rd:4x` is 8px and `p:4` is
16px, so `rd:8x` gives a 24px outer radius. Account for borders and changed
theme/root values; spacing and radius do not share the same unit system.

- Use `rd:100%` on a square for a circle, `rd:9999px` for a pill. Parent
  `overflow:hidden` clips child corners but can also clip focus indicators.

- `shadow:`, `inset-shadow:`, and the shadow-outline slots compose into one
  `box-shadow`, so a ring and an elevation coexist:
  `shadow-outline-width:2 shadow-outline-color:iris-800/40`. `inset-shadow:1x`
  can mark a pressed state. Standard provides `shadow:1x` through `shadow:6x`;
  choose the level from the project's elevation system.
- Borders carry structure and state, shadows carry depth. Step a border's
  color on hover, never its width, which would shift layout. List rows use
  `divide-y divide-color:gray-500`.

## Layout

Use explicit utilities or enabled [structural shortcuts](presets.md#structural-shortcuts)
for repeated arrangements. Use
`align-items:baseline` when mixed type sizes share a row, grid when items align
across rows:
`d:grid grid-columns:[repeat(auto-fit,_minmax(min(100%,16rem),_1fr))] gap:4`.

- Page shell: `w:100% max-w:6c m-x:auto p-x:4 p-x:6@md`. The `1c…9c` scale
  sizes those caps and is unrelated to breakpoints. Use the
  [site family](presets.md#site-frame) for shared page rules and section heights.
- Write the narrow layout bare and add wider overrides. `@sm` means 768px and
  wider, not "small". Change layout where content breaks, not at every step.
- For components whose layout depends on allocated space, use container queries:

```html
<section class="container-type:inline-size">
  <article class="d:flex flex-direction:column gap:2 flex-direction:row@container-md align-items:center@container-md gap:4@container-md">...</article>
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

Use transitions for state changes and keyframes for a defined sequence. Name
the properties: `transition-property:all` can animate unintended changes.
`transition-property:` takes `colors`, `opacity`, `shadow`, `transform`, or an
exact list like `[opacity,_scale]`. Bare durations are milliseconds, for example
`transition-duration:150 transition-timing:smooth`. Named easing and keyframe
values are in [composition](composition.md); motion is not required on every control.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate
            animation-fill:both animation:none@motion-reduce">...</div>
```

- `@starting` transitions an element in from its pre-insertion state without a
  keyframe: `opacity:0@starting translate-y:1@starting`.
- Prefer opacity/transforms for routine motion. Layout and filter animations
  need measurement; `will-change:transform` is not a default or a guaranteed fix.
- For reduced motion, remove nonessential animation, transition and transform
  changes: `animation:none@motion-reduce`, `transition-property:none@motion-reduce`,
  `scale:100@motion-reduce`. Keep state understandable without motion.

## Accessibility

Keep native semantics and focus. Style the states the element actually supports;
classes do not implement labels, keyboard navigation or disabled behavior.
If a custom outline is needed, set its style as well as width and color:

```html
<button type="button" class="outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:iris-800">
  Save
</button>
```

- Prefer the browser outline. `@focus-visible` follows browser heuristics, not
  a strict pointer/keyboard split. Outlines and shadow rings both avoid layout
  changes; a shadow-only ring still needs a forced-colors outline fallback.
  `@focus-within` or `@in-focus` can style a composite widget's owner.
- Focus order follows DOM order; visual reordering alone scatters the tab
  sequence.
- WCAG 2.5.8 AA requires 24×24 CSS-pixel targets or its spacing, equivalent,
  inline, user-agent or essential exceptions. 44px is a useful touch target,
  not a universal component minimum. `min-h:11 min-w:11` gives 44px at the
  default spacing; recheck themed sizes and avoid overlapping hit areas.
- Meaning never rides on hue alone. Raise borders, text, and rings under
  `@contrast-more`; keep structure visible with `border-width:1@forced-colors`.
- Associate visible labels and hints in markup. `@user-invalid` and
  `@peer-user-invalid` style native validation after interaction; custom errors
  need `aria-invalid` and `aria-describedby`, not a color change alone.
- When application CSS clears native control styles, every state including
  focus must be redrawn. `field-sizing:content` grows a textarea with content.
- Use native `disabled` when appropriate. `aria-disabled` keeps existing
  focusability but requires code to suppress activation and value changes;
  allow Tab/Shift+Tab to leave. See [interaction boundaries](presets.md#interaction-boundaries).
- Prefer a native `<dialog>` opened with `showModal()`. A custom modal must
  provide its name, initial focus, focus containment, Escape, background
  inertness and focus return. `role="dialog"` or styling alone supplies none
  of that behavior.

Remember prefix-specific units: `scale:105` means 105%, not `scale:1.05`;
`line-height:6` is a multiplier, while `line-height:6x` is a theme length.
For reusable compositions, see [component patterns](patterns.md).
