# Implement Design Decisions

Use the project's interaction model and existing TeaCSS tokens. See
[Standard scales](standard.md#values) and [component patterns](patterns.md).

## Color

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

Use the seven role scales or existing Official semantics in components. Define
no component color tokens and use no raw colors. Select physical palettes
centrally and switch root `data-css-<role>` attributes; local selections override
the site. Focused defaults to neutral. Follow the [palette bands](standard.md#choosing-a-step),
keep steps unchanged across modes, and verify contrast.

| Role | Example |
| --- | --- |
| Page | `bg-color:neutral-100 text-color:neutral-950` |
| Panel | `bg-color:neutral-150 border-color:neutral-500` |
| Control | `bg-color:neutral-200 border-color:neutral-600` |
| Secondary text | `text-color:neutral-900` |
| Interactive fill | `bg-color:neutral-200 bg-color:neutral-300@hover bg-color:neutral-400@active` |
| Status | `bg-color:failure-200 text-color:failure-950`, plus text that names the status. |
| Scrim | `bg-color:$color-backdrop` with Official enabled. |

Prefer 200 backgrounds with 950 text. Verify solid 800/850 foregrounds in each
palette and mode, or reuse Official’s solid/solid-foreground pair.
Prefer explicit text colors over parent opacity, which fades the whole subtree.
For glass, pair `bg-color:neutral-150/80 backdrop-blur:2x` with
`bg-color:neutral-150@transparency-reduce backdrop-blur:none@transparency-reduce`.

## Typography

- Type scales align by index: `font-size:3x line-height:3x`. Line-height named
  tokens and `x` values are lengths; bare numbers are multipliers.
- Preflight resets heading presentation; choose heading levels by meaning.
- Constrain prose with `max-w:[65ch]`; use `text-wrap:balance` for headings and
  `text-wrap:pretty` for paragraphs. `overflow-wrap:anywhere` also reduces
  min-content width.
- Single-line truncation needs constrained width plus
  `overflow:hidden text-overflow:ellipsis white-space:nowrap` and `min-w:0`
  inside flex. Use `line-clamp:2` for multiple lines; keep full text accessible.
- Use `font-variant-numeric:tabular-nums` for aligned/live numbers,
  `slashed-zero` for identifiers, and `letter-spacing:wide` for uppercase labels.
- Theme families are `sans`, `classic` (serif), and `mono`. Register application
  fonts with `--font-family-<name>`.

## Surfaces

Concentric corners follow **outer radius = inner radius + inset**. At default
16px root size/radius factor 1, an `rd:4x` (8px) control inside `p:4` (16px)
matches an `rd:8x` (24px) container. Include borders and changed theme values;
spacing and radius use different scales.

- Use `rd:100%` on squares for circles, `rd:9999px` for pills.
  `overflow:hidden` clips child corners and focus indicators.
- Shadows and rings compose: `shadow:2x shadow-outline-width:2
  shadow-outline-color:focused-900/40`. `inset-shadow:1x` can mark a pressed state.
- Change border color rather than width to avoid layout shifts.
  Row separators use `divide-y-width:1 divide-color:neutral-500`.

## Layout

Use [Official structures](presets.md#structural-shortcuts) when enabled, or
compose utilities. `align-items:baseline` aligns mixed type; grid aligns across
rows: `d:grid grid-columns:[repeat(auto-fit,_minmax(min(100%,16rem),_1fr))] gap:4`.

- Shell: `w:100% max-w:6c m-x:auto p-x:4 p-x:6@md`. `1c…9c` are width caps,
  not breakpoints. [Site](presets.md#site-frame) supplies shared page rules.
- Start narrow and add breakpoints where content needs them; `@sm` starts at
  768px. For allocated rather than viewport width, set
  `container-type:inline-size` on an ancestor and use `@container-md` on children.
- Logical edges (`p-s:4`, `m-s:auto`, `i-s:0`, `rd-ss:4x`) follow direction.
  Mirror directional icons with `scale-x:-100@rtl`.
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

Official also provides `outline-color:$color-focused@focus-visible`.
[Role configuration](setup.md#role-palettes-and-mode-regions) selects colors, not focus state.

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

Inspect generated selectors, computed styles, and actual rendering when layout
or state changes. Check the cases affected by the change:

- Narrow/wide layouts, overflow, local RTL, and nested component ownership.
- Visible focus on scrolled controls; dismissal and focus return for overlays.
- Pseudo-element paint, state overrides, and relevant user preferences.
- Production CSS when transforms/minification can affect output.

Report what was exercised; emitted reduced-motion or safe-area rules alone do
not verify the user's preference or device insets.
