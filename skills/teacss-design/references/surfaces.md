# Surfaces

A surface is a plane the user can perceive: card, control, sheet, image. Its
craft comes from three coordinated decisions — corner, edge, and depth.

## Radius

The radius scale is in pixels, and one spacing unit is `4px`:

| Token | `1x` | `2x` | `3x` | `4x` | `5x` | `6x` | `7x` | `8x` | `9x` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Radius | 3px | 4px | 6px | 8px | 12px | 16px | 20px | 24px | 32px |

Nested corners must be concentric: **outer = inner + padding**.

| Inner | Padding | Outer |
| --- | --- | --- |
| `rd:2x` (4) | `p:1` (4) | `rd:4x` (8) |
| `rd:4x` (8) | `p:2` (8) | `rd:6x` (16) |
| `rd:4x` (8) | `p:3` (12) | `rd:7x` (20) |
| `rd:5x` (12) | `p:3` (12) | `rd:8x` (24) |

```html
<article class="rd:6x p:2 bg-color:gray-150">
  <button class="rd:4x p-x:3 p-y:2">Open</button>
</article>
```

Choose one base radius per application and derive the rest from it.
`rd:full` belongs to pills, avatars, and circular icon buttons only — on a
rectangle it reads as a mistake. Drop the radius to `rd:none` on any edge
that meets the viewport or a parent edge; a rounded corner against a
straight edge leaves a visible sliver.

When a child must be clipped by the parent's corner, the parent needs
`overflow:hidden`, and the child's own radius should still be concentric so
the clip is not doing all the work. `corner-shape:` (squircles, bevels,
notches) is experimental — confirm browser support before shipping it.

## Depth

Six elevation levels, used consistently, are a system. Ad-hoc shadows are
noise.

| Level | Use |
| --- | --- |
| `shadow:px` | Hairline edge that must not affect layout |
| `shadow:1x` | Resting control, subtle lift off the page |
| `shadow:2x` | Card or panel |
| `shadow:3x` | Raised card, hover state of `2x` |
| `shadow:4x` | Popover, dropdown, tooltip |
| `shadow:5x` | Dialog, drawer |
| `shadow:6x` | Full-screen overlay surface |

Rules that keep the ladder honest:

- One level per layer, and one step of change on hover
  (`shadow:2x shadow:3x@hover`), never two levels at once.
- Higher elevation means closer to the user. A dropdown must never sit below
  the card that opened it.
- Elevation shadows are black-based, so they nearly vanish on dark surfaces.
  Add `border-width:1 border-color:gray-500` or raise the surface step so
  depth still reads in dark mode.
- Tint a shadow only for a reason, such as a colored focus glow:
  `shadow:3x shadow-color:iris-800/40`.

`shadow:`, `inset-shadow:`, and the two shadow-outline slots compose into one
`box-shadow`, so a ring and an elevation coexist without overwriting each
other:

```html
<button class="shadow:2x shadow-outline-width:2 shadow-outline-color:iris-800/40">
  Selected
</button>
```

Use `inset-shadow:1x` for pressed states and sunken wells, where the surface
should look pushed into the page.

## Edges

Borders communicate structure and state; shadows communicate depth. A border
that exists only to fake elevation should be a shadow.

- Structural border: `border-width:1 border-color:gray-500`.
- Interactive border: step the color, not the width —
  `border-color:gray-600@hover`. Changing width on hover shifts layout.
- Selected or focused border: `border-color:iris-800`, or a shadow outline
  when the width must not affect layout.
- Dividers between list rows: `divide-y divide-color:gray-500` on the
  container, which skips the last child automatically. Reach for per-child
  border utilities only when the divider needs exceptions.

## Images and media

Images need a hairline so a white photo does not bleed into a white page. The
outline must be pure black or pure white — a tinted neutral picks up the
surface color and reads as dirt on the edge. This is one of the few places a
`@dark` override is correct, because literal colors do not flip:

```html
<img class="rd:5x shadow-outline-width:1 shadow-outline-color:black/10 shadow-outline-color:white/10@dark" />
```

Reserve the box: `aspect-ratio:video object-fit:cover w:full` prevents the
layout jump when the image loads, and `object-position:center` keeps the
subject in frame while the box changes size.

## Translucent surfaces

Glass is a material, not a default. It costs contrast and compositing, so use
it where layering is the point — a sticky header over scrolling content, a
command palette above a page.

```html
<header class="bg-color:gray-150/80 backdrop-blur:2x border-b-width:1 border-color:gray-500">
  ...
</header>
```

Always provide the opaque fallback for users who reduce transparency:
`bg-color:gray-150@transparency-reduce backdrop-blur:none@transparency-reduce`.

## Loading placeholders

`skeleton` supplies the visual placeholder: it hides descendants, applies a
pulsing surface, and renders an empty element as a block. It is visuals only
— announce loading state in markup, keep the placeholder's box the same size
as the real content so nothing jumps, and prefer skeletons over spinners for
content that has a known shape.

## Checks

- Nested radii are concentric, and edges that meet a boundary are square.
- Every elevated element sits on a named level, and no element carries two.
- Depth still reads in dark mode.
- Borders are structural or stateful, never decorative depth.
- Media has a reserved box and a hairline outline in both modes.
