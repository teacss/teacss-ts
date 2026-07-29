# `translate-x`

Moves an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the translate-x: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `translate-x:` | named forms `full`; numbers such as `1`, `2`, `4`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[12px]`); variable `$name` (e.g. `$translateX`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `translate-x:1`, `translate-x:1/2`, `translate-x:[12px]` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
