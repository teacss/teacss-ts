# `text-wrap`

Controls text wrap, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-wrap: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-wrap:` | named forms `wrap`, `nowrap`, `balance`, `pretty`, `stable`; arbitrary CSS `[value]` (e.g. `[balance]`); variable `$name` (e.g. `$wrap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-wrap:wrap`, `text-wrap:[balance]`, `text-wrap:$wrap` |

## Notes

- Rule kind: `shorthand`
