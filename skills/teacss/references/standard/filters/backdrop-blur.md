# `backdrop-blur`

Applies a blur backdrop filter to pixels behind the element, useful for glassy overlays and frosted panels. TeaCSS exposes it through the backdrop-blur: token prefix.

Standard category: [filters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `backdrop-blur:` | theme scale `1x…6x`; named forms `none` | variable `$name` / `$name\|fallback` | `backdrop-blur:none`, `backdrop-blur:1x`, `backdrop-blur:2x` |

## Notes

- Rule kind: `composer`
