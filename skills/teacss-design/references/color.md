# Color

Standard's palette is organized by role. Every family exposes the same steps,
and the variables flip per mode, so a correct role choice is automatically a
correct dark-mode choice. The family and step tables live in
[the Standard guide](../../teacss/references/standard.md#colors); this file
covers the design decisions on top of them.

## Build the surface stack first

Decide the depth of each plane before coloring anything else. One neutral
family carries the whole stack.

| Plane | Background | Border | Body text |
| --- | --- | --- | --- |
| Page | `bg-color:gray-100` | — | `text-color:gray-950` |
| Card or panel | `bg-color:gray-150` | `border-color:gray-500` | `text-color:gray-950` |
| Control | `bg-color:gray-200` | `border-color:gray-600` | `text-color:gray-950` |
| Sunken well | `bg-color:gray-100` | `border-color:gray-500` | `text-color:gray-900` |

A raised plane is one step lighter in light mode and one step lighter in the
dark palette too — that is what the flipped variables buy. Never encode depth
as "lighter" or "darker" by hand.

Pick the neutral whose tint matches the dominant accent: `gray` is pure,
`mauve` leans purple, `slate` blue, `sage` green, `olive` lime, `sand` yellow.
Two neutral families in one interface read as a rendering bug.

## Move along a band for interaction

Each role band has room for states. Step within the band; never jump bands.

| Element | Rest | Hover | Active or selected |
| --- | --- | --- | --- |
| Subtle button | `bg-color:gray-200` | `bg-color:gray-300@hover` | `bg-color:gray-400@active` |
| Solid button | `bg-color:iris-800` | `bg-color:iris-850@hover` | `bg-color:iris-850@active` |
| Border | `border-color:gray-500` | `border-color:gray-600@hover` | `border-color:gray-700@focus-within` |
| Ghost item | `bg-color:transparent` | `bg-color:gray-200@hover` | `bg-color:gray-300@aria-selected` |

Solid `800`/`850` fills pair with `text-color:white` in most families. The
bright families `sky`, `mint`, `lime`, `yellow`, and `amber` need a dark
foreground instead — use the family's own `950` step, such as
`bg-color:amber-800 text-color:amber-950`.

## Text hierarchy

| Role | Token |
| --- | --- |
| Primary | `text-color:gray-950` |
| Secondary | `text-color:gray-900` |
| Placeholder or hint | `text-color:gray-900` at a smaller size, not at lower opacity |
| On a solid accent | `text-color:white` |
| Link | `text-color:blue-950`, `text-color:blue-900@hover` |
| Inherited (icons, decorations) | `text-color:current` |

Two text steps is usually the whole hierarchy. If a third level seems
necessary, the problem is normally size or spacing, not color.

## Status colors

Use the conventional families so meaning survives without a label, and pair a
subtle surface with readable text rather than tinting text alone.

| Meaning | Subtle surface | Border | Text | Solid |
| --- | --- | --- | --- | --- |
| Danger | `bg-color:red-200` | `border-color:red-500` | `text-color:red-950` | `bg-color:red-800` |
| Success | `bg-color:green-200` | `border-color:green-500` | `text-color:green-950` | `bg-color:green-800` |
| Warning | `bg-color:amber-200` | `border-color:amber-500` | `text-color:amber-950` | `bg-color:amber-800` |
| Info | `bg-color:blue-200` | `border-color:blue-500` | `text-color:blue-950` | `bg-color:blue-800` |

Color is never the only signal — pair it with an icon or a word. See
[accessibility](accessibility.md).

## Disabled, overlays, and other special cases

- **Disabled**: drop to the low end of the band and remove affordance —
  `bg-color:gray-200 text-color:gray-900 cursor:not-allowed@disabled`. A
  single `opacity:50` on a complex control fades borders and icons
  unpredictably; use it only on simple, single-color elements.
- **Scrim**: `bg-color:black/50` behind a modal. Literal colors do not flip,
  which is exactly right for a scrim — it must darken in both modes.
- **Glass**: `bg-color:gray-150/80 backdrop-blur:2x`, with a
  `@transparency-reduce` fallback that restores the opaque surface.
- **Focus ring**: an accent step with enough contrast against both the
  control and the page — `outline-color:iris-800`. Keep one ring color for
  the whole application.
- **Form accents**: `accent-color:iris-800` for native checkboxes and radios,
  `caret-color:iris-800` for text inputs, `text-color:white@::selection` with
  `bg-color:iris-800@::selection` for selected text.
- **Categorical data**: choose families that differ in hue, not steps that
  differ in lightness — `iris-800`, `jade-800`, `amber-800`, `crimson-800`,
  `cyan-800` all read as peers.

## Dark mode

The palette flips; the classes do not change. Three rules keep it that way:

1. Never write a `@dark` step swap such as
   `bg-color:gray-100 bg-color:gray-900@dark`. It inverts the design instead
   of adapting it.
2. Reserve literal colors (`white`, `black`, hex, color functions) for values
   that must stay fixed in both modes: scrims, brand marks, text on a solid
   accent.
3. Verify shadows in dark mode. Elevation shadows are black-based and mostly
   disappear on dark surfaces; add a border or step the surface up when depth
   stops reading.

Use `@dark` only for the rare element whose *structure* changes with the
mode, such as swapping a logo asset or lowering a decorative image's
brightness: `filter-opacity:80@dark`.

`@dark` and `@light` follow the class-driven mode; `@os-dark` and `@os-light`
follow the operating-system preference. Style with the class-driven mode
unless the application deliberately has no theme control.

## Custom palettes and semantic roles

Register a brand family in the CSS entry before using it, including its dark
values; an unregistered family-step emits invalid CSS silently.

```css
@custom {
  --color-brand-200: #ccfbf1;
  --color-brand-500: #5eead4;
  --color-brand-800: #0f766e;
}
@custom dark {
  --color-brand-200: #032f2c;
  --color-brand-500: #115e59;
  --color-brand-800: #2dd4bf;
}
```

Register every step the interface uses — a missing step of a registered
family emits nothing at all. Standard's role variables are consumed through
the variable form: `bg-color:$color-background`, `text-color:$color-foreground`,
`border-color:$color-border`. The bare names do not work as values.

## Checks

- One neutral family across surfaces, borders, and body text.
- Every interactive color has hover, active, focus, and disabled values from
  the same band.
- No hand-written `@dark` step swaps.
- Solid fills paired with a foreground that actually contrasts, including in
  the bright families.
- Status meaning carried by more than hue.
