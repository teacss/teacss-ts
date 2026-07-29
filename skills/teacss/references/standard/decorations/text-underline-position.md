# `text-underline-position`

Chooses where underline decoration is positioned relative to the text. TeaCSS exposes it through the underline-position: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `underline-position:` | named forms `auto`, `under`, `left`, `right`; arbitrary CSS `[value]` (e.g. `[under_left]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `underline-position:auto`, `underline-position:[under_left]`, `underline-position:$position` |
