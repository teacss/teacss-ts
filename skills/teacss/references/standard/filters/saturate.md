# `saturate`

Applies a saturate filter to the element, changing rendered pixels without changing layout. TeaCSS exposes it through the saturate: token prefix.

Standard category: [filters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `saturate:` | numbers such as `0`, `5`, `10` | variable `$name` / `$name\|fallback` | `saturate:0`, `saturate:5`, `saturate:10` |

## Notes

- Rule kind: `composer`
