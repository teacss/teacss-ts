# `line-snap`

Controls whether line boxes snap their baselines or containment edges to a line grid. TeaCSS exposes it through the line-snap: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-snap:` | named forms `none`, `baseline`, `contain`; arbitrary CSS `[value]` (e.g. `[baseline]`); variable `$name` (e.g. `$snap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-snap:none`, `line-snap:[baseline]`, `line-snap:$snap` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
