# `text-decoration-skip-box`

Controls how a decoration line propagated from an ancestor crosses the target element's margin, border, padding, and content boxes. TeaCSS exposes it through the decoration-skip-box: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-skip-box:` | named forms `none`, `all`; arbitrary CSS `[value]` (e.g. `[all]`); variable `$name` (e.g. `$skip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-skip-box:none`, `decoration-skip-box:[all]`, `decoration-skip-box:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Text Decoration Level 4 properties have limited browser support.
