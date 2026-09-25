# `rule-visibility-items`

Controls CSS rule-visibility-items, column-rule-visibility-items, and row-rule-visibility-items.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-vis:`, `rule-column-vis:`, `rule-row-vis:` | named forms `all`, `around`, `between`, `normal`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-vis:all`, `rule-vis:$visibility`, `rule-vis:around` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
