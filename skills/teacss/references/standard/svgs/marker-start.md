# `marker-start`

Attaches an SVG marker to the first vertex of a shape or path. TeaCSS exposes it through the marker-start: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `marker-start:` | named forms `none`; CSS functions such as `url(#arrow-start)`; arbitrary CSS `[value]` (e.g. `[url(#arrow-start)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `marker-start:none`, `marker-start:[url(#arrow-start)]`, `marker-start:url(#arrow-start)` |
