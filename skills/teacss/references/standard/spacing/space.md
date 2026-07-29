# `space`

Adds space between sibling children on one axis without adding space before the first child or after the last child. TeaCSS exposes it through the space-x:, space-y:, space-a:, and space-c: token prefixes.

Standard category: [spacing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `space-x:`, `space-y:`, `space-a:`, `space-c:` | theme scale `1x…9x` | variable `$name` / `$name\|fallback` | `space-x:1x`, `space-x:2x`, `space-x:3x` |

## Notes

- Rule kind: `composer`
