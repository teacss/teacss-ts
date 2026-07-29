# `clip-rule`

Chooses the fill algorithm used when an SVG clip path has overlapping regions. TeaCSS exposes it through the clip-rule: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `clip-rule:` | named forms `nonzero`, `evenodd` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `clip-rule:nonzero`, `clip-rule:evenodd` |
