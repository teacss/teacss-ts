# `column-width`

Sets the preferred width of columns in a multi-column container. TeaCSS exposes it through the column-width: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `column-width:` | container scale `1c`; named forms `auto`; numbers such as `12`; arbitrary CSS `[value]` (e.g. `[20ch]`); variable `$name` (e.g. `$measure`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `column-width:auto`, `column-width:[20ch]`, `column-width:$measure` |
