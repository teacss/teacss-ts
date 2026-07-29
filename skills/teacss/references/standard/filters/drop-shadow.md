# `drop-shadow`

Applies a drop shadow filter to the element, changing rendered pixels without changing layout. TeaCSS exposes it through the drop-shadow: token prefix.

Standard category: [filters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `drop-shadow:` | theme scale `1x…5x`; named forms `none` | variable `$name` / `$name\|fallback` | `drop-shadow:none`, `drop-shadow:1x`, `drop-shadow:2x` |

## Notes

- Rule kind: `composer`
