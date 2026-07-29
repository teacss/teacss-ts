# `translate-z`

Moves an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the translate-z: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `translate-z:` | numbers such as `1`, `2`, `4`; arbitrary CSS `[value]` (e.g. `[12px]`, `[-12px]`); variable `$name` (e.g. `$translateZ`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `translate-z:1`, `translate-z:[12px]`, `translate-z:$translateZ` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
