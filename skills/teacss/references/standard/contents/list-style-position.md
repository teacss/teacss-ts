# `list-style-position`

Controls whether list markers sit inside or outside the list item's content box. TeaCSS exposes it through the list-style-position: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `list-style-position:` | named forms `inside`, `outside`; arbitrary CSS `[value]` (e.g. `[inside]`); variable `$name` (e.g. `$listStylePosition`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `list-style-position:inside`, `list-style-position:[inside]`, `list-style-position:$listStylePosition` |
