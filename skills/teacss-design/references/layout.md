# Layout

Layout is the first design pass: grouping, rhythm, and reading order decide
whether the rest of the work is even visible.

## Group with stacks

Most interface structure is a stack. Standard supplies the three common ones
as bare shortcuts, and the gap goes on the container:

```html
<div class="vstack gap:4">
  <header class="hstack gap:2 justify-content:space-between">...</header>
  <div class="centered gap:2">...</div>
</div>
```

`hstack` is a row with centered cross-axis alignment, `vstack` is a column,
`centered` centers on both axes (`inline-centered` for the inline variant).
Use `align-items:baseline` instead when text of different sizes sits in one
row — centering by box makes mixed type look misaligned.

Grid is the better tool when items must align across rows — a label column, a
form, a card deck:

```html
<div class="d:grid grid-columns:[repeat(auto-fit,_minmax(16rem,_1fr))] gap:4">...</div>
```

## Rhythm

Use one spacing rhythm and make the difference between levels obvious. Space
within a group must be visibly smaller than space between groups, or the
grouping does not read.

| Relationship | Gap |
| --- | --- |
| Label to its control | `gap:1` |
| Items inside a control (icon and text) | `gap:2` |
| Fields in a form | `gap:4` |
| Blocks inside a card | `gap:4` |
| Cards in a list | `gap:4` or `gap:5x` |
| Sections on a page | `gap:6x` to `gap:8x` |

Prefer `gap:` on the container over margins on children — margins collapse,
double up, and leave a stray edge on the first or last item. Reach for the
`space-*` utilities only when the children cannot be a flex or grid parent.
Padding inside a surface should relate to its radius (see
[surfaces](surfaces.md)).

## Page shell

Centering plus a measure cap plus responsive gutters is the whole shell:

```html
<main class="w:full max-w:6c m-x:auto p-x:4 p-x:6@md vstack gap:6x">...</main>
```

The `1c…9c` container scale (16rem to 80rem) is the sizing scale for these
caps; it is unrelated to the breakpoint names. Full-bleed sections opt out by
escaping the shell, not by removing its padding.

## Adapt by width

Write the narrow layout on the bare utility and add wider overrides — the
default must be the constrained case, because that is the one that breaks.

```html
<div class="vstack gap:4 d:grid@sm grid-columns:2@sm grid-columns:3@lg">...</div>
```

Breakpoints are minimum widths: `@xs` 520px, `@sm` 768px, `@md` 1024px,
`@lg` 1280px, `@xl` 1640px. `@sm` does not mean "small screens"; it means
768px and wider. Change layout where the content breaks, not at every named
step — most interfaces need two or three breakpoints total.

## Adapt by container

A component that renders in a page, a sidebar, and a modal should respond to
its own width, not the viewport's:

```html
<section class="container-type:inline-size">
  <article class="vstack gap:2 hstack@container-md gap:4@container-md">...</article>
</section>
```

Container widths are `@container-sm` 24rem through `@container-2xl` 42rem,
with `@container-min-[…]` for anything else. Name the container
(`container-name:sidebar`) when nested containers would otherwise be
ambiguous.

## Direction

Use logical directions so right-to-left works without a second layout:
`p-s:4` and `p-e:4` for inline start and end, `m-s:auto` to push an item to
the inline end, `i-s:0` for inline-start insets, `rd-ss:4x` for the logical
start corner. The physical suffixes `t`, `r`, `b`, `l` are correct only for
things that are genuinely physical, such as a drop shadow's offset.

Reserve `@rtl` for content that must actually mirror — a directional arrow
icon (`scale-x:-100@rtl`) — and never for text or spacing that logical
properties already handle.

## Layering and scrolling

- Stick with `pos:sticky` plus an inset: `pos:sticky i-u:0 z-index:10`. The
  bare position keywords are not utilities; the prefix is `pos:`.
- Keep a small, documented set of z-index levels — for example `10` sticky
  chrome, `20` sticky overlays, `40` popovers, `50` modals. Ad-hoc values
  like `z-index:9999` are how stacking bugs start.
- A scroll container needs `overflow-y:auto` plus `min-h:0` when it lives
  inside a flex parent, or it grows instead of scrolling.
- `overscroll-behavior:contain` on modals, drawers, and inner scroll panes
  stops the page behind them from scrolling.
- Respect device insets on full-bleed surfaces:
  `p-b:[env(safe-area-inset-bottom)]`.

## Flex sizing

Three utilities resolve most flex bugs: `flex-shrink:0` on an element that
must keep its size (icon, avatar, action button), `min-w:0` on a flex child
whose text needs to truncate, and `flex-grow:1` on the one element that
should absorb slack.

## Checks

- Related items are visibly closer than unrelated ones.
- Gaps come from the container; margins are the exception.
- The narrowest layout is the default, with overrides added upward.
- Component-level adaptation uses container queries.
- Inline direction uses logical properties throughout.
- Every scroll container actually scrolls, and modals contain overscroll.
