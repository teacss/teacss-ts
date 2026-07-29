# `text-indent`

Indents the first formatted line of a block of text. TeaCSS exposes it through the text-indent: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-indent:` | named forms `px`; numbers such as `2`, `8`, `16`; percentages such as `50%`; arbitrary CSS `[value]` (e.g. `[2em]`, `[2em_hanging]`, `[2em_each-line]`); variable `$name` (e.g. `$indent`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-indent:px`, `text-indent:[2em]`, `text-indent:$indent` |
