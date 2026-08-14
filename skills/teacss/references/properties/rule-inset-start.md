# `rule-inset-start`

Controls CSS rule-inset-start, column-rule-inset-start, and row-rule-inset-start. Use these classes when that property needs to be set directly from markup.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-start:`, `rule-column-inset-start:`, `rule-row-inset-start:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; lengths such as `10px`; percentages such as `10%`; one-component arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-start:0`, `rule-inset-start:[calc(1px_+_2px)]`, `rule-inset-start:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
- The endpoint accepts exactly one top-level value. Spaces inside a function such as `calc()` do not create extra components.
