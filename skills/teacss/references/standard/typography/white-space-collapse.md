# `white-space-collapse`

Controls how consecutive spaces and line breaks are collapsed or preserved before wrapping. TeaCSS exposes it through the white-space-collapse: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `white-space-collapse:` | named forms `collapse`, `discard`, `preserve`, `preserve-breaks`, `preserve-spaces`, `break-spaces`; arbitrary CSS `[value]` (e.g. `[preserve]`); variable `$name` (e.g. `$whiteSpaceCollapse`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `white-space-collapse:collapse`, `white-space-collapse:[preserve]`, `white-space-collapse:$whiteSpaceCollapse` |

## Notes

- Tier: `advanced`
