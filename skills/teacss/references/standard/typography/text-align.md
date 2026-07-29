# `text-align`

Aligns inline content within each line box. TeaCSS exposes it through the text-align: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-align:` | named forms `left`, `center`, `right`, `justify`, `start`, `end`, `match-parent`, `justify-all`; arbitrary CSS `[value]` (e.g. `[center]`); variable `$name` (e.g. `$align`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-align:left`, `text-align:[center]`, `text-align:$align` |

## Notes

- Rule kind: `shorthand`
