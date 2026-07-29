# `blur`

Applies a blur filter to the element, changing rendered pixels without changing layout. TeaCSS exposes it through the blur: token prefix.

Standard category: [filters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `blur:` | theme scale `1x…6x`; named forms `none` | variable `$name` / `$name\|fallback` | `blur:none`, `blur:1x`, `blur:2x` |

## Notes

- Rule kind: `composer`
