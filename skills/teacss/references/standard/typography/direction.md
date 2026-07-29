# `direction`

Sets the base writing direction for inline content, such as left-to-right or right-to-left. TeaCSS exposes it through the direction: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `direction:` | named forms `ltr`, `rtl`; arbitrary CSS `[value]` (e.g. `[rtl]`); variable `$name` (e.g. `$direction`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `direction:ltr`, `direction:[rtl]`, `direction:$direction` |
