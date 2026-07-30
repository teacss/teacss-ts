# Standard: shadows

This category contains 12 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`shadow`](shadow.md) | `shadow:` | `mixed` |
| [`shadow-color`](shadow-color.md) | `shadow-color:` | `composer` |
| [`shadow-outline-width`](shadow-outline-width.md) | `shadow-outline-width:` | `composer` |
| [`shadow-outline-color`](shadow-outline-color.md) | `shadow-outline-color:` | `composer` |
| [`shadow-outline-offset`](shadow-outline-offset.md) | `shadow-outline-offset:` | `composer` |
| [`shadow-outline-offset-color`](shadow-outline-offset-color.md) | `shadow-outline-offset-color:` | `composer` |
| [`inset-shadow`](inset-shadow.md) | `inset-shadow:` | `mixed` |
| [`inset-shadow-color`](inset-shadow-color.md) | `inset-shadow-color:` | `composer` |
| [`inset-shadow-outline-width`](inset-shadow-outline-width.md) | `inset-shadow-outline-width:` | `composer` |
| [`inset-shadow-outline-color`](inset-shadow-outline-color.md) | `inset-shadow-outline-color:` | `composer` |
| [`text-shadow`](text-shadow.md) | `text-shadow:` | `mixed` |
| [`text-shadow-color`](text-shadow-color.md) | `text-shadow-color:` | `composer` |

## Composition

`shadow:`, `inset-shadow:`, the outside shadow outline, and the inside shadow outline occupy independent slots in one composed `box-shadow` stack, so they can coexist on the same element. `text-shadow:` is separate and affects glyphs rather than the element box.

Pair a themed layer with its matching color composer: `shadow:4x shadow-color:teal-700`, `inset-shadow:2x inset-shadow-color:teal-500`, or `text-shadow:4x text-shadow-color:pink-500`. A complete arbitrary shadow keeps the color authored inside that value.

An outside outline needs `shadow-outline-width:`. `shadow-outline-offset:` creates its gap, `shadow-outline-color:` colors the outline, and `shadow-outline-offset-color:` colors only the gap. The inset outline uses its own `inset-shadow-outline-width:` and `inset-shadow-outline-color:` pair.

`shadow:none` and `inset-shadow:none` clear only their own composed slots. `text-shadow:none` clears the glyph shadow. Use `shadow:[…]`, `inset-shadow:[…]`, or `text-shadow:[…]` for a complete custom layer; `box-shadow:` is not a current Standard utility. Spread-plus-inset text shadows are browser-gated.

Example: `shadow:4x shadow-color:teal-700 shadow-outline-width:2 shadow-outline-color:sky-500 shadow-outline-offset:3 shadow-outline-offset-color:white`.

[Back to the Standard property index](../index.md).
