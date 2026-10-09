# Implement Design Decisions

Use supported tokens and the project's interaction model; see [scales](standard.md#values)
and [patterns](patterns.md). Apply approved renames to owned call sites without aliases.

## Color

Write [role steps](standard.md#choosing-a-step) and apply states with suffix
conditions; component classes stay unchanged when the site's palette changes.
Neutral builds structure, primary marks the signal, the four state roles mark
state, each only in its allowed forms.

| Role | Example |
| --- | --- |
| Page | `bg-color:neutral-150 text-color:neutral-950` |
| Panel | `bg-color:neutral-100 rd:4x` (no border; a lighter surface rises) |
| Control | `bg-color:neutral-100 border-color:neutral-600 border-color:neutral-700@hover` |
| Secondary / tertiary text | `text-color:neutral-900` / `text-color:neutral-800` |
| Interactive fill | `bg-color:neutral-200 bg-color:neutral-300@hover bg-color:neutral-400@active` |
| Primary action | `bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover` (3:1; `primary-900` + `neutral-100` for 4.5:1) |
| Selected | `bg-color:primary-200 bg-color:primary-300@hover` |
| Status | `bg-color:failure-200 text-color:failure-950`, plus text that names the status. |
| Destructive | `bg-color:failure-900 text-color:neutral-100 bg-color:failure-950@hover` |
| Scrim | `bg-color:neutral-950/32`; tint follows palette and mode. |

Prefer explicit text colors over parent opacity, which fades the whole subtree.
For glass, pair `bg-color:neutral-150/80 backdrop-blur:2x` with
`bg-color:neutral-150@transparency-reduce backdrop-blur:none@transparency-reduce`.

## Typography

- Use the [density table](standard.md#density) for data-dense screens; otherwise
  prefer [Official text/heading scales](presets.md#typography) when their metrics fit.
  Named/`x` line heights are lengths; bare numbers are multipliers.
- Preflight resets headings; HTML levels express meaning.
- Prose: `max-w:[65ch]`; headings: `text-wrap:balance`; paragraphs: `text-wrap:pretty`.
  `overflow-wrap:anywhere` reduces min-content width.
- Truncate with constrained width, `overflow:hidden text-overflow:ellipsis
  white-space:nowrap` and flex `min-w:0`; use `line-clamp:2` for multiple lines.
  Keep full text accessible.
- Use `font-variant-numeric:tabular-nums` for aligned numbers, `slashed-zero` for
  identifiers, `letter-spacing:wide` for uppercase labels.
- Families: `sans`, `classic` (serif), `mono`; register fonts with `--font-family-<name>`.

## Surfaces

Concentric corners follow **outer radius = inner radius + inset**. At default
16px root size/radius factor 1, an `rd:2x` (4px) control inside a `p:1` (4px)
toolbar matches an `rd:4x` (8px) container. Include borders and changed theme values;
spacing and radius use different scales.

- Use `rd:50%` on squares for circles, `rd:9999px` for pills; rows inside an 8px
  panel with 4px padding take `rd:2x`. Write `rd:Nx`, not `rd:$radius-Nx`.
  `overflow:hidden` clips child corners and focus indicators.
- Shadows and rings compose: `shadow:2x shadow-outline-width:2
  shadow-outline-color:focused-900/40`. `inset-shadow:1x` can mark a pressed state.
- Change border color rather than width to avoid layout shifts.
  Row separators use `divide-y-width:1 divide-color:neutral-500`.

## Layout

Use [Official structures](presets.md#structural-shortcuts) when enabled, or
compose utilities. `ali:baseline` aligns mixed type; grid aligns across
rows: `d:grid grid-columns:[repeat(auto-fit,_minmax(min(100%,16rem),_1fr))] gap:4`.

- Shell: `w:100% max-w:6c m-x:auto p-x:4 p-x:6@md`. `1c…9c` are width caps,
  not breakpoints. [Site](presets.md#site-frame) supplies shared page rules.
- Start narrow and add breakpoints where content needs them; `@sm` starts at
  768px. For allocated rather than viewport width, set
  `container-type:inline-size` on an ancestor and use `@container-md` on children.
- [Logical edges](standard.md#directions) (`p-s:4`, `m-s:auto`, `i-s:0`)
  follow text flow; physical edges (`p-l:4`) hold geometry.
  Mirror icons with `scale-x:-100@rtl`.
- `pos:sticky i-u:0 z-index:10` creates a sticky region; use a small set of
  z-index levels. Bare position keywords are not utilities.
- Scroll panes need `overflow-y:auto` and `min-h:0` inside flex;
  `overscroll-behavior:contain` limits scroll chaining. Full-bleed surfaces may
  need `p-b:[env(safe-area-inset-bottom)]`.
- `flex-shrink:0` holds size, `min-w:0` permits text truncation, and
  `flex-grow:1` fills remaining space.

## Motion

Choose transition properties explicitly, e.g. `transition-property:[opacity,_scale]`.
Named sets include `colors`, `opacity`, `shadow`, and `transform`.
Bare durations are milliseconds; scale values are percentages:
`transition-duration:150 transition-timing:smooth scale:105`.
See [composition](composition.md) for animation and easing definitions.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate
            animation-fill:both animation:none@motion-reduce">...</div>
```

For entry transitions, use `opacity:0@starting translate-y:1@starting`.
Remove nonessential motion with `animation:none@motion-reduce`,
`transition-property:none@motion-reduce`, or `scale:100@motion-reduce`; state
must stay understandable. Measure layout/filter animation before adding
`will-change`.

## Accessibility

Keep native semantics and focus. CSS does not implement widget behavior.
A custom outline needs style, width, and color:

```html
<button type="button" class="outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900@focus-visible">
  Save
</button>
```

[Role configuration](setup.md#global-role-palettes-and-color-scheme) selects colors, not focus state.

- Preserve native outlines. `@focus-visible` follows browser heuristics;
  shadow rings need an outline fallback in forced colors. `@focus-within` or
  `@in-focus` can highlight a widget owner without changing DOM focus order.
- Size targets for the interaction. `min-h:11 min-w:11` gives 44px at default
  spacing; recheck themed sizes, spacing between targets, and overlapping hit areas.
- Convey status through text as well as color. Strengthen borders/text/rings
  with `@contrast-more`; retain boundaries with `border-width:1@forced-colors`.
- Associate labels and hints. `@user-invalid` / `@peer-user-invalid` reflect
  native validation; custom errors need `aria-invalid`, explanatory text, and
  `aria-describedby`.
- When resetting controls, restore all states including focus.
  `textarea textarea--autosize` permits manual resize where content sizing
  is unsupported; it requires Official.
- Native `disabled` supplies behavior. `aria-disabled` keeps focusability and
  needs code to block activation/value changes while allowing Tab/Shift+Tab.
- Open native dialogs with `showModal()`. Custom modals must handle naming,
  initial focus, focus containment, Escape, background inertness, and focus return.

## Verify the rendered result

Check emitted CSS, computed styles and rendering for affected cases:

- Narrow/wide layouts, overflow, local RTL, and nested component ownership.
- Scrolled focus; overlay dismissal and focus return.
- Pseudo-element paint, overrides and user preferences.
- Production transforms/minification.

Report exercised cases; emitted rules alone do not verify preferences or device insets.
