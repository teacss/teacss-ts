# `rule-width`

Sets the width used by rule.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-width:`, `rule-column-width:`, `rule-row-width:` | named forms `thin`, `medium`, `thick`; nonnegative numbers such as `1`, `2`; nonnegative theme spacing keys such as `1x`; lengths such as `10px`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-width:thin`, `rule-width:2`, `rule-width:$ruleWidth` |
| the same prefixes with `[value]` | structurally valid raw CSS | `rule-width:[1px,_2px]`, `rule-width:[10%]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
- Bare percentages are unmatched because CSS `<line-width>` does not accept them. Brackets are the raw escape hatch and leave support validation to the renderer.
