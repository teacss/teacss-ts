# `rule-style`

Sets the visual style used by rule. TeaCSS exposes it through the rule-style:, rule-column-style:, and rule-row-style: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-style:`, `rule-column-style:`, `rule-row-style:` | named forms `solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `inset`, `outset`, `hidden`, `none`; arbitrary CSS `[value]` (e.g. `[solid,_dashed]`, `[repeat(auto,_solid,_dashed)]`); variable `$name` (e.g. `$ruleStyle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-style:solid`, `rule-style:[solid,_dashed]`, `rule-style:$ruleStyle` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
