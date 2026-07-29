# `border-shape`

Replaces the normal rectangular border path with one or two CSS basic shapes. It is separate from border-radius and corner-shape. TeaCSS exposes it through the border-shape: token prefix.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-shape:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[circle(50%)]`, `[circle(50%)_padding-box,_inset(10%)_content-box]`); variable `$name` (e.g. `$borderShape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-shape:none`, `border-shape:[circle(50%)]`, `border-shape:$borderShape` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Borders Level 4 shape controls have limited browser support.
