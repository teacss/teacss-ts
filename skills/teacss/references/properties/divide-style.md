# `divide-style`

Sets the visual style used by divide.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `divide-style:`, `divide-inline-style:`, `divide-block-style:` | named forms `solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `inset`, `outset`, `hidden`, `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `divide-style:solid`, `divide-inline-style:[wavy]`, `divide-block-style:$style` |

CSS-wide keywords are not accepted on this composed slot.
Logical axis styles override the common style. Style alone does not draw a divider.
