---
name: teacss-design
description: "Design polished interfaces in TeaCSS: pick palette roles and interaction states, size type, build surfaces and elevation, structure layout, tune motion, and keep controls accessible. Use when building or reviewing TeaCSS UI code, when a screen should look or feel better, or when auditing an interface for craft."
---

# Design with TeaCSS

Polish is never one decision. It is many small decisions that agree with each
other, and TeaCSS makes them checkable: the Standard theme already encodes the
ladders — role-based color steps, index-aligned type scales, a pixel radius
scale, and six elevation levels. Design by choosing a position on a ladder,
not by inventing a value.

This skill covers design judgment. Token grammar, configuration, and the
complete property vocabulary belong to the TeaCSS skill; confirm any
unfamiliar prefix in [its property reference](../teacss/references/properties/index.md)
before writing it, because an unmatched token emits nothing and fails
silently.

Respect the project first. Match its existing neutral family, spacing rhythm,
radius, and motion language. Apply a principle below where the project has no
answer yet, or where the current answer is inconsistent with itself.

## Quick reference

| Reference | Use for |
| --- | --- |
| [color](references/color.md) | Surfaces, borders, text pairs, status, states, dark mode, custom brand palettes |
| [typography](references/typography.md) | Type roles, the paired scales, measure, wrapping, numerals, truncation |
| [surfaces](references/surfaces.md) | Radius, elevation, borders, dividers, images, glass, loading placeholders |
| [layout](references/layout.md) | Stacks, gaps, grids, page shells, breakpoints, container queries, RTL |
| [motion](references/motion.md) | Durations, easings, state transitions, entrances, reduced motion |
| [accessibility](references/accessibility.md) | Focus, targets, contrast, forms, environment conditions |
| [patterns](references/patterns.md) | Complete blueprints for button, field, card, dialog, menu, table, empty state |

## Working order

Design in this order so a later pass cannot hide an earlier failure: layout
and hierarchy, then type, then color, then surface and elevation, then
motion, then accessibility. Reversing it produces interfaces that are
decorated but not structured.

## Core principles

### 1. Choose a role, then a step

Palette steps are semantic bands, not brightness values: `100`–`150`
backgrounds, `200`–`400` UI backgrounds, `500`–`700` borders, `800`–`850`
solid fills, `900`–`950` text. Pick the band the element belongs to, then move
along it for interaction. Because the variables flip per mode, role-driven
classes are dark-ready with no `@dark` override.

### 2. Use one step across the three type axes

`font-size:Nx`, `line-height:Nx`, and `letter-spacing:Nx` are index-aligned:
step `5x` is `1.25rem` over `1.75rem` at `-0.005em`. Matching the index gives
correct leading and optical tracking for free — display sizes track tighter
automatically. Mixing indexes is how type starts to look homemade.

### 3. Keep nested radii concentric

Outer radius = inner radius + padding. The radius scale is in pixels
(`1x` 3, `2x` 4, `3x` 6, `4x` 8, `5x` 12, `6x` 16, `7x` 20, `8x` 24,
`9x` 32) and one spacing unit is `4px`, so a `rd:4x` control inside `p:2`
(8px) padding wants `rd:6x` on the parent. Equal radii on closely nested
surfaces is the most common reason an interface looks slightly wrong.

### 4. Treat elevation as a ladder

`shadow:1x` resting control, `2x` card, `3x` raised or hovered card, `4x`
popover and dropdown, `5x`–`6x` modal and drawer. One level per layer, one
step of change on hover. Use borders for structure and state; use shadows for
depth. A border that exists only to fake depth should be a shadow instead.

### 5. Space by relationship

Put the gap on the container (`gap:`), not margins on children — the
container owns the rhythm and nothing collapses or double-counts. Space
within a group must be visibly smaller than space between groups: `gap:1`
from a label to its control, `gap:4` between fields, `gap:6x` between
sections.

### 6. Transition state, animate arrival

Interactive state changes use transitions, which interrupt cleanly:
`transition-property:colors transition-duration:150`. Reserve
`animation:<name>` for elements that arrive once. Never transition `all`;
name the properties that actually change.

### 7. Define five states for every interactive element

Rest, `@hover`, `@active`, `@focus-visible`, and `@disabled`. A control that
only styles rest and hover feels dead under the keyboard and lies when it is
unavailable. Move along one role band for the states rather than changing
family or lightness direction.

### 8. Focus rings are design, not debris

`outline-width:2@focus-visible outline-offset:2` with an outline color that
contrasts against the surface. Do not remove an outline without providing a
visible replacement, and prefer `@focus-visible` so pointer users do not see
a ring on every click.

### 9. Size targets for the pointer

`44px` is the practical minimum for touch: `min-h:11 min-w:11`. Keep the
visual control as small as the design needs and grow the hit area with
padding or `@pointer-coarse` overrides instead of enlarging the visuals.

### 10. Build hierarchy from steps, not opacity

Secondary text is `text-color:gray-900` against `950`, not `opacity:60` on
the primary color. Opacity fades the whole element, drags in whatever is
behind it, and produces contrast values nobody can predict.

### 11. Adapt to the environment, not only the width

Width is one axis. Also answer `@motion-reduce`, `@contrast-more`,
`@forced-colors`, `@transparency-reduce`, and `@pointer-coarse`. For
component-level adaptation prefer container queries over viewport
breakpoints so a card behaves the same in a sidebar and in a page.

### 12. Name the repetition

A utility fragment repeated across elements becomes a `@shortcut` in the CSS
entry; a component with variants becomes a `recipe`. Copied twelve-class
strings drift apart, and drift is what makes an interface look unmaintained.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| `scale:1.05` for a hover zoom | `scale:105` — scale values are percentages |
| `bg-color:gray-100 bg-color:gray-900@dark` | Drop the override; palette steps already flip |
| `transition:full` on an interactive element | Name the properties: `transition-property:colors` |
| A `1px` border used only for depth | `shadow:2x`, and keep borders for structure and state |
| Same `rd:` on a card and its inner button | Make them concentric: inner + padding |
| `outline-style:none` on a focusable control | Replace it with a `@focus-visible` ring |
| `opacity:50` for secondary text | Step down the palette instead |
| `line-height:6` meaning "spacing 6" | It is the unitless multiplier `6`; use `line-height:6x` |
| Mixed `gray` and `slate` surfaces | One neutral family per application |
| Literal `[#hex]` colors on adaptive surfaces | Palette steps, or `@custom`-registered families |
| Entrance animation replayed on every hover | Instant feedback, or a transition under `150ms` |
| Icon-only control with no accessible name | Add the label; see the accessibility reference |

## Review output

When asked to review rather than build, stay read-only and report findings in
one table ordered by severity:

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | `src/Card.tsx:28` | `rd:6x` on card and inner button | `rd:8x` card, `rd:6x` button with `p:2` | Nested corners must be concentric |

- `HIGH` blocks or misleads: unreachable control, invisible focus, unreadable
  contrast, a systemic failure repeated across the surface.
- `MEDIUM` harms comprehension or consistency.
- `LOW` is isolated polish.

Cite `path/to/file:line`, consolidate one root cause into one row, and list
what you verified — including tokens you confirmed against the property
reference. End with `Block` (any `HIGH`), `Needs changes`, or `Approve`.
