# `mask-edges`

Controls mask edges, one part of how a mask hides or reveals painted pixels.

See [gradient composition](../composition.md#gradients) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `mask-t-1-color:`, `mask-t-9-color:`, `mask-b-1-color:`, `mask-b-9-color:`, `mask-l-1-color:`, `mask-l-9-color:`, `mask-r-1-color:`, `mask-r-9-color:`, `mask-x-1-color:`, `mask-x-9-color:`, `mask-y-1-color:`, `mask-y-9-color:` | named forms `black`, `transparent`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `mask-t-1-color:black`, `mask-t-1-color:transparent`, `mask-t-9-color:black` |
| `mask-t-1-position:`, `mask-t-9-position:`, `mask-b-1-position:`, `mask-b-9-position:`, `mask-l-1-position:`, `mask-l-9-position:`, `mask-r-1-position:`, `mask-r-9-position:`, `mask-x-1-position:`, `mask-x-9-position:`, `mask-y-1-position:`, `mask-y-9-position:` | percentages such as `0%`, `50%`, `100%`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `mask-t-1-position:0%`, `mask-t-1-position:50%`, `mask-t-1-position:100%` |

CSS-wide keywords are not accepted on this composed slot.
