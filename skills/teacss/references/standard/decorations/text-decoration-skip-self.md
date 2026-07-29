# `text-decoration-skip-self`

Controls which decoration lines propagated from an ancestor should skip the target element. TeaCSS exposes it through the decoration-skip-self: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-skip-self:` | named forms `auto`, `skip-all`, `skip-underline`, `skip-overline`, `skip-line-through`, `no-skip`; arbitrary CSS `[value]` (e.g. `[skip-underline_skip-overline]`); variable `$name` (e.g. `$skip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-skip-self:auto`, `decoration-skip-self:[skip-underline_skip-overline]`, `decoration-skip-self:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Text Decoration Level 4 properties have limited browser support.
