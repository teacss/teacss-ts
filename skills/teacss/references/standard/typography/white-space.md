# `white-space`

Controls how spaces and line breaks are collapsed, preserved, or allowed to wrap. TeaCSS exposes it through the white-space: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `white-space:` | named forms `normal`, `nowrap`, `pre`, `pre-line`, `pre-wrap`, `break-spaces`; arbitrary CSS `[value]` (e.g. `[pre]`); variable `$name` (e.g. `$whiteSpace`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `white-space:normal`, `white-space:[pre]`, `white-space:$whiteSpace` |

## Notes

- Rule kind: `shorthand`
