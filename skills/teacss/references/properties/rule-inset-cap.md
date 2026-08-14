# `rule-inset-cap`

Controls CSS rule-inset-cap, column-rule-inset-cap, and row-rule-inset-cap. Use these classes when that property needs to be set directly from markup.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-cap:`, `rule-column-inset-cap:`, `rule-row-inset-cap:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; lengths such as `10px`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-cap:0`, `rule-inset-cap:[10%]`, `rule-inset-cap:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
- Cap forms are shorthands, so an arbitrary value may contain multiple top-level components.
