# `text-align-all`

Sets alignment for every line, including behavior normally split out from text-align. TeaCSS exposes it through the text-align-all: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-align-all:` | named forms `start`, `end`, `left`, `right`, `center`, `justify`, `match-parent`; arbitrary CSS `[value]` (e.g. `[center]`); variable `$name` (e.g. `$alignAll`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-align-all:start`, `text-align-all:[center]`, `text-align-all:$alignAll` |

## Notes

- Tier: `advanced`
