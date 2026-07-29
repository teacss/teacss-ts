# `rule-visibility-items`

Controls CSS rule-visibility-items, column-rule-visibility-items, and row-rule-visibility-items. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the rule-vis:, rule-column-vis:, and rule-row-vis: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-vis:`, `rule-column-vis:`, `rule-row-vis:` | named forms `all`, `around`, `between`, `normal`; variable `$name` (e.g. `$visibility`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-vis:all`, `rule-vis:$visibility`, `rule-vis:around` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
