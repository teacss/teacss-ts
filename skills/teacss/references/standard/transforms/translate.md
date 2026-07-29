# `translate`

Moves an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the translate: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `translate:` | named forms `full`, `none`; numbers such as `1`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[8px_4px]`, `[8px_4px_2px]`); variable `$name` (e.g. `$translate`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `translate:full`, `translate:1/2`, `translate:[8px_4px]` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
