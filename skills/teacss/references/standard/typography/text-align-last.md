# `text-align-last`

Controls text align last, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-align-last: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-align-last:` | named forms `auto`, `start`, `end`, `left`, `right`, `center`, `justify`, `match-parent`; arbitrary CSS `[value]` (e.g. `[center]`); variable `$name` (e.g. `$alignLast`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-align-last:auto`, `text-align-last:[center]`, `text-align-last:$alignLast` |

## Notes

- Tier: `advanced`
