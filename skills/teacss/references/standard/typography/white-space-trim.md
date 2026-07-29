# `white-space-trim`

Controls whether leading, trailing, or inner white space is discarded before layout. TeaCSS exposes it through the white-space-trim: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `white-space-trim:` | named forms `none`, `discard-before`, `discard-after`, `discard-inner`; arbitrary CSS `[value]` (e.g. `[discard-before_discard-after]`); variable `$name` (e.g. `$whiteSpaceTrim`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `white-space-trim:none`, `white-space-trim:[discard-before_discard-after]`, `white-space-trim:$whiteSpaceTrim` |

## Notes

- Tier: `advanced`
