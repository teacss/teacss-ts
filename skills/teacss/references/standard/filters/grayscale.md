# `grayscale`

Applies a grayscale filter to the element, changing rendered pixels without changing layout. TeaCSS exposes it through the grayscale: token prefix.

Standard category: [filters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grayscale:` | numbers such as `0`, `5`, `10` | variable `$name` / `$name\|fallback` | `grayscale:0`, `grayscale:5`, `grayscale:10` |

## Notes

- Rule kind: `composer`
