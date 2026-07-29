# `marker-mid`

Attaches SVG markers to every middle vertex of a shape or path. TeaCSS exposes it through the marker-mid: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `marker-mid:` | named forms `none`; CSS functions such as `url(#marker-dot)`; arbitrary CSS `[value]` (e.g. `[url(#marker-dot)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `marker-mid:none`, `marker-mid:[url(#marker-dot)]`, `marker-mid:url(#marker-dot)` |
