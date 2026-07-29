# `box-snap`

Controls how block boxes align to a baseline grid. TeaCSS exposes it through the box-snap: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `box-snap:` | named forms `none`, `block-start`, `block-end`, `center`, `baseline`, `last-baseline`; arbitrary CSS `[value]` (e.g. `[baseline]`); variable `$name` (e.g. `$snap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `box-snap:none`, `box-snap:[baseline]`, `box-snap:$snap` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
