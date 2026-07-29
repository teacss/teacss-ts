# `min-intrinsic-sizing`

Controls how scroll containers and extrinsic sizing affect an element's minimum intrinsic size. TeaCSS exposes it through the min-intrinsic-sizing: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `min-intrinsic-sizing:` | named forms `legacy`, `zero-if-scroll`, `zero-if-extrinsic`; arbitrary CSS `[value]` (e.g. `[zero-if-scroll_zero-if-extrinsic]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `min-intrinsic-sizing:legacy`, `min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]`, `min-intrinsic-sizing:zero-if-scroll` |
