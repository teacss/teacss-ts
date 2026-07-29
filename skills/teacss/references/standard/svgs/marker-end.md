# `marker-end`

Attaches an SVG marker to the final vertex of a shape or path. TeaCSS exposes it through the marker-end: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `marker-end:` | named forms `none`; CSS functions such as `url(#arrow-end)`; arbitrary CSS `[value]` (e.g. `[url(#arrow-end)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `marker-end:none`, `marker-end:[url(#arrow-end)]`, `marker-end:url(#arrow-end)` |
