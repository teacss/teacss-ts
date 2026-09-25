# Implement Design Decisions

Use [skill routing](../SKILL.md#route-interface-decisions) for design judgment.
Examples use Standard defaults, not mandatory design choices; preserve project
tokens and interaction. See [Standard](standard.md#values) for units and scales.

## Color

Use semantic [colors](standard.md#colors). With a neutral family, surface steps
100/150/200 can separate page/panel/control; measure actual contrast.
States: `bg-color:gray-200 bg-color:gray-300@hover bg-color:gray-400@active`.

| Plane | Background | Border | Text |
| --- | --- | --- | --- |
| Page | `bg-color:gray-100` | — | `text-color:gray-950` |
| Panel | `bg-color:gray-150` | `border-color:gray-500` | `text-color:gray-950` |
| Control | `bg-color:gray-200` | `border-color:gray-600` | `text-color:gray-950` |
| Secondary | — | — | `text-color:gray-900` |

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

Standard type scales are index-aligned: `font-size:3x line-height:3x`.
Named line heights are lengths; bare numbers are multipliers.

- Preflight resets heading presentation, not semantic level.
- Text: `max-w:[65ch]`, `text-wrap:balance` (headings), `text-wrap:pretty`
  (paragraphs). `overflow-wrap:anywhere` also reduces min-content width.
- Truncation: `overflow:hidden text-overflow:ellipsis white-space:nowrap`,
  constrained width and `min-w:0` in flex; `line-clamp:2` for multiple lines.
  Keep full text accessible.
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

- Shadows and rings compose: `shadow-outline-width:2
  shadow-outline-color:iris-800/40` with `shadow:1x` through `shadow:6x`;
  `inset-shadow:1x` can mark pressed state.
- Change border color, not width, to avoid layout shifts.
  Row separators: `divide-y-width:1 divide-color:gray-500`.

## Layout

Use [structural shortcuts](presets.md#structural-shortcuts) for repeated layouts,
`align-items:baseline` for mixed type in a row, grid for cross-row alignment:
`d:grid grid-columns:[repeat(auto-fit,_minmax(min(100%,16rem),_1fr))] gap:4`.

- Shell: `w:100% max-w:6c m-x:auto p-x:4 p-x:6@md`; `1c…9c` are width caps,
  not breakpoints. [Site](presets.md#site-frame) shares page rules and heights.
- Start narrow; `@sm` means 768px and wider. Break where content requires it.
- Query allocated space with containers:

```html
<section class="container-type:inline-size">
  <article class="d:flex flex-direction:column gap:2 flex-direction:row@container-md align-items:center@container-md gap:4@container-md">...</article>
</section>
```

- Logical edges (`p-s:4`, `m-s:auto`, `i-s:0`, `rd-ss:4x`) follow direction;
  mirror directional icons with `scale-x:-100@rtl`.
- Position with `pos:sticky i-u:0 z-index:10`; bare position keywords are not
  utilities. Keep a small documented set of z-index levels.
- A scroll pane needs `overflow-y:auto` plus `min-h:0` inside a flex parent;
  modals need `overscroll-behavior:contain`. Full-bleed surfaces respect
  `p-b:[env(safe-area-inset-bottom)]`.
- `flex-shrink:0` holds a size, `min-w:0` lets text truncate, `flex-grow:1`
  absorbs slack.

## Motion

Name transition properties, not `all`: `transition-property:[opacity,_scale]`.
Named sets include `transition-property:colors`, `transition-property:opacity`,
`transition-property:shadow`, and `transition-property:transform`.
Bare durations are milliseconds: `transition-duration:150 transition-timing:smooth`.
See [composition](composition.md) for keyframes and easing.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate
            animation-fill:both animation:none@motion-reduce">...</div>
```

- Pre-insertion transitions: `opacity:0@starting translate-y:1@starting`.
- Measure layout/filter animations; `will-change:transform` is not a default fix.
- For reduced motion, remove nonessential animation, transition and transform
  changes: `animation:none@motion-reduce`, `transition-property:none@motion-reduce`,
  `scale:100@motion-reduce`. Keep state understandable without motion.

## Accessibility

Keep native semantics/focus; classes supply no behavior. Custom outlines need
style, width and color:

```html
<button type="button" class="outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:iris-800">
  Save
</button>
```

- Preserve native outline. `@focus-visible` uses browser heuristics, not a strict
  keyboard/pointer split. Shadow rings need a forced-colors outline fallback.
  Use `@focus-within` or `@in-focus` on a widget's owner; keep DOM focus order.
- WCAG 2.5.8 AA requires 24×24 CSS-pixel targets or its spacing, equivalent,
  inline, user-agent or essential exceptions. 44px is a useful touch target,
  not a universal component minimum. `min-h:11 min-w:11` gives 44px at the
  default spacing; recheck themed sizes and avoid overlapping hit areas.
- Meaning never rides on hue alone. Raise borders, text, and rings under
  `@contrast-more`; keep structure visible with `border-width:1@forced-colors`.
- Associate labels/hints. `@user-invalid` / `@peer-user-invalid` follow native
  validation; custom errors need `aria-invalid` and `aria-describedby`.
- Restyle all states when clearing native styles, including focus.
  `textarea textarea--autosize` falls back to manual resize without content sizing.
- Use native `disabled` when appropriate. `aria-disabled` keeps existing
  focusability but requires code to suppress activation and value changes;
  allow Tab/Shift+Tab to leave. See [interaction boundaries](presets.md#interaction-boundaries).
- Prefer `<dialog>` with `showModal()`. Custom modals need naming, initial focus,
  focus containment, Escape, background inertness and focus return; CSS supplies none.

## Verify the rendered result

For layout, selector or state changes, reproduce the target element first.
Inspect generated selectors, then computed styles and the painted result;
successful matching alone proves neither correct targeting nor alignment.

- Check narrow and wide layouts, subject-level RTL and nested instances when
  ownership/direction matters. Compare scroll width with available width.
- Tab to overflowed controls: the whole focus indicator must be visible, not
  just the button's center. Check dismissal and focus return for overlays.
- Test relevant states and overrides; inspect pseudo-element paint for marks
  and rings. A centered layout box can still paint off-center.
- Run the production CSS path when transforms/minification may change output.
  Report browser, viewport and tested states; distinguish emitted reduced-motion
  or safe-area rules from actually exercised preferences/device insets.

For reusable compositions, see [component patterns](patterns.md).
Remember `scale:105` means 105%, not `scale:1.05`; `line-height:6` is a
multiplier while `line-height:6x` is a theme length.
