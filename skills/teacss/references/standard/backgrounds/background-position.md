# `background-position`

Controls background position, one layer of the element's background painting. TeaCSS exposes it through the bg-position: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-position:` | named forms `top`, `bottom`, `left`, `right`, `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; percentages such as `50%`; lengths such as `10px`; arbitrary CSS `[value]` (e.g. `[25%_75%]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-position:top`, `bg-position:[25%_75%]`, `bg-position:$position` |
