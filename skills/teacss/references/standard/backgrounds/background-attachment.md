# `background-attachment`

Controls background attachment, one layer of the element's background painting. TeaCSS exposes it through the bg-attachment: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-attachment:` | named forms `fixed`, `local`, `scroll`; arbitrary CSS `[value]` (e.g. `[local]`); variable `$name` (e.g. `$attachment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-attachment:fixed`, `bg-attachment:[local]`, `bg-attachment:$attachment` |
