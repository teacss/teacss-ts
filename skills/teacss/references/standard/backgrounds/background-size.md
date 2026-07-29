# `background-size`

Controls background size, one layer of the element's background painting. TeaCSS exposes it through the bg-size: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-size:` | named forms `auto`, `cover`, `contain`, `full`; percentages such as `50%`; lengths such as `100px`; arbitrary CSS `[value]` (e.g. `[120px_60px]`); variable `$name` (e.g. `$size`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-size:auto`, `bg-size:[120px_60px]`, `bg-size:$size` |
