# `background-image`

Controls background image, one layer of the element's background painting. TeaCSS exposes it through the bg-image: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-image:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[url(image.svg)]`); variable `$name` (e.g. `$image`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-image:none`, `bg-image:[url(image.svg)]`, `bg-image:$image` |
