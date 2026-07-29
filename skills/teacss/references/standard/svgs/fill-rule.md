# `fill-rule`

Chooses the algorithm that decides which parts of an SVG shape count as the inside of the fill. TeaCSS exposes it through the fill-rule: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `fill-rule:` | named forms `nonzero`, `evenodd` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `fill-rule:nonzero`, `fill-rule:evenodd` |
