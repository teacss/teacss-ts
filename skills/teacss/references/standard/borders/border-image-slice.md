# `border-image-slice`

Controls border image slice, one part of the border drawn around the element. TeaCSS exposes it through the border-image-slice: token prefix.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-image-slice:` | numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[30_fill]`); variable `$name` (e.g. `$slice`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-image-slice:0`, `border-image-slice:[30_fill]`, `border-image-slice:$slice` |
