# `rule-inset-end`

Controls CSS rule-inset-end, column-rule-inset-end, and row-rule-inset-end. Use these classes when that property needs to be set directly from markup.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-end:`, `rule-column-inset-end:`, `rule-row-inset-end:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; lengths such as `10px`; percentages such as `10%`; one-component arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-end:0`, `rule-inset-end:[calc(1px_+_2px)]`, `rule-inset-end:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
- The endpoint accepts exactly one top-level value. Spaces inside a function such as `calc()` do not create extra components.
