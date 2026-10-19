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
| Page | `bg-color:neutral-100 bg-color:neutral-150@surface-layered text-color:neutral-950` |
| Panel | `material-surface` |
| Control | `bg-color:neutral-100 border-color:neutral-600 border-color:neutral-700@hover` |
| Secondary / tertiary text | `text-color:neutral-900` / `text-color:neutral-800` |
| Interactive fill | `bg-color:neutral-200 bg-color:neutral-300@hover bg-color:neutral-400@active` |
| Primary action | `btn btn--primary` (at least 4.5:1) |
| Selected | `bg-color:primary-200 bg-color:primary-300@hover` |
| Status | `bg-color:failure-200 text-color:failure-950`, plus text that names the status. |
| Destructive | `btn btn--failure` |
| Scrim | `bg-color:neutral-950/32`; tint follows palette and mode. |

Prefer explicit text colors over parent opacity, which fades the whole subtree.
For glass, pair `bg-color:neutral-150/80 backdrop-blur:2x` with
`bg-color:neutral-150@transparency-reduce backdrop-blur:none@transparency-reduce`.

### Meaning across surfaces

| Meaning | Color | Example |
| --- | --- | --- |
| State: requires action or judgement | Four state roles plus text | Renewal due: warning; rejected: failure |
| Category: nominal group | Fixed dictionary name and order | Office, industrial; vacancy is a fact, not failure |
| Measurement or direction | Ordered meaning scale, or a site-defined pair | Occupancy: 300–900; up/down around neutral-150 |

Share data, category order, number formatting, units and meaning classes across
workbench, analysis and report. Keep interaction/selection classes in the surface.
A meaning uses the same name and target in every view; primary changes must not
change data colors. Modes change values, never steps.

| Rule | Workbench / analysis | Report |
| --- | --- | --- |
| Mode and font | Global appearance and font | Same globals, no report override |
| Signal and controls | Primary for action/selection; controls allowed | No primary, controls or compact |
| Density and numbers | Official 32px table; compact controls optional; tabular/end-aligned numbers | Same table and units; no compact |
| Charts and surface | Shared dictionary; page follows the root surface style, panels use `material-surface` | Direct name/value labels; one neutral-100 page, whitespace and neutral-500 section lines |

Use `article-hans` for report paragraphs, keep tables outside prose, and use
`heading-6x font-variant-numeric:tabular-nums` for KPIs. Report pages have no
rounded shell, shadows or surface shortcuts; table/chart frames may use `rd:4x`.
See the [report pattern](patterns.md#report).

## Buttons

Use one `primary` action per view. Ordinary groups use `outline` in hairline
or `neutral` in layered surfaces, never both. Use `minimal` for Cancel/toolbars.
State actions need nearby same-state text explaining the consequence: `failure`
for destruction, `warning` to proceed despite a warning, `success` for approval,
`general` for information. Keep one per group without primary, except an
approve/reject pair. Use sentence-case verb-and-object labels and show why a
disabled action is impossible. Follow the [loading lifecycle](presets.md#button-variants).

## Typography

| Screen | Label | Prose | Heading |
| --- | --- | --- | --- |
| Application UI | 1x–3x | 1x–3x | 3x–6x |
| Documentation and long-form reading | 1x–3x for controls | 2x–4x | 3x–7x |
| Marketing | All | All | All |

Mono headings belong to marketing. Prices and key figures use Sans with tabular
digits; `stat-value` is 24px at a 16px root. `btn--large` has an 18px marketing
label; application hit areas grow without exceeding label 3x.


- Use the [density table](standard.md#density) for data-dense screens; otherwise
  prefer [Official typography roles](presets.md#typography) when their metrics fit.
  Named/`x` line heights are lengths; bare numbers are multipliers.
- Preflight resets headings; HTML levels express meaning.
- Prose: `max-w:[65ch]`; headings: `text-wrap:balance`; paragraphs: `text-wrap:pretty`.
  `overflow-wrap:anywhere` reduces min-content width.
- Truncate with constrained width, `overflow:hidden text-overflow:ellipsis
  white-space:nowrap` and flex `min-w:0`; use `line-clamp:2` for multiple lines.
  Keep full text accessible.
- Use `font-variant-numeric:tabular-nums` for aligned numbers. Geist Sans has no
  slashed-zero feature; Geist Mono has a slashed zero by default.
  Use `letter-spacing:wide` for uppercase labels.
- Families: `sans`, `classic` (serif), `mono`; register fonts with `--font-family-<name>`.

## Surfaces

Set one root `data-css-surface` style for the product. Default `hairline` uses
neutral-100 pages and bordered panels. `layered` uses neutral-150 pages and
neutral-100 panels with transparent borders. Use the six
[materials](presets.md#materials) for panels and overlays; controls keep their
own styling. Materials do not choose text colors or hover behavior.

### Radius in enterprise software

Choose corners by element role, not size or taste:

| Element | Radius |
| --- | --- |
| Control: button, input, select, tab, pagination link, toolbar item, row inside a popup (menu, listbox, select option) | `rd:2x` (4px) |
| Small part: badge, kbd, checkbox, tree row, code label, skeleton | `rd:1x` (3px) |
| Surface: card, panel, popover, dropdown, dialog, undocked sheet, chart frame, image tile | `rd:4x` (8px) |
| Pill: switch track, meter, progress, a chip meant to read as a pill | `rd:9999px` |
| Circle: avatar, status dot, radio, step marker (square elements only) | `rd:50%` |
| Table cell, joined inner edge, full-bleed band, docked sidebar | `rd:0` |

Rules:

- **Concentric nesting.** When one layer sits inside another with 8px or less
  between them, outer = inner + padding + border: an `rd:2x` row in an `rd:4x`
  panel with `p:1`. Past 8px, each layer keeps its own class (a dialog with
  `p:6` is still `rd:4x`; its buttons are still `rd:2x`).
- **Larger corners.** `rd:5x` (12px) and up belong to marketing and landing
  pages. The explicit exception is `material-fullscreen` at `rd:6x`; ordinary
  tables, forms, panels, dialogs and toolbars retain their smaller corners.
- **Square what touches an edge.** A panel docked to the viewport or another
  panel, a table inside a card that clips it (`overflow:hidden`), and the inner
  sides of joined controls (`join`) have no radius on the touching side.
  Clip joined footers locally with square top corners and a bottom radius of
  `max(0px, outer radius - border width)`. Keep preview overflow visible.
- **Tables have no rounded cells.** Round the frame around the table, not the
  rows; a selected or hovered row is a full-width band.
- **Buttons are not pills.** Only status chips and filters may use
  `rd:9999px`; primary and secondary actions stay `rd:2x`.
- **One knob.** Scale radii with `--T-radius-factor` on html; never swap steps
  per component. Use `rd:Nx` in markup and `$radius-*` in CSS templates.
- **Circles need squares.** `rd:50%` on a non-square element makes an ellipse;
  `rd:9999px` on a square makes a circle by accident. Use each for its intent.

`overflow:hidden` clips child corners and focus indicators; inset a focus ring
(`look-ring-inset`) inside clipped surfaces.
- Shadows and rings compose: `shadow:2x shadow-outline-width:2
  shadow-outline-color:focused-900/40`. `inset-shadow:1x` can mark a pressed state.
- Rounded tabs use fill and weight, not a bottom stripe; keep `aria-selected`
  and a forced-colors border cue.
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

Use color changes for presses with no transition. Hover can change one color
step over 100ms. Entry and overlay transitions use opacity with 4px movement
over 150ms; no blur or scaling from a trigger. Icon switches crossfade only.
Reserve staggered entry for marketing page heroes. The animation vocabulary
remains available for illustrations; see [composition](composition.md).

```html
<div class="transition-overlay opacity:0@starting translate-y:1@starting">...</div>
```

Use `transition:none@motion-reduce` and `animation:none@motion-reduce` for
nonessential motion. State must remain understandable without motion.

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
