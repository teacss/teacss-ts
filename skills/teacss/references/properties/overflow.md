# `overflow`

Controls what happens when content is larger than the box on one or both axes.

See [overflow composition](../composition.md#truncation-and-overflow) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `overflow:`, `overflow-x:`, `overflow-y:`, `overflow-inline:`, `overflow-block:` | named forms `auto`, `hidden`, `clip`, `visible`, `scroll`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `overflow:auto`, `overflow-x:scroll`, `overflow-inline:clip` |

Every form spells the CSS property out, so the logical axes are
`overflow-inline:` and `overflow-block:`, not the `a` / `c` direction codes used
by the positional `overflow-clip-m-*` family.
