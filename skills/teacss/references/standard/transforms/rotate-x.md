# `rotate-x`

Rotates an element visually around its transform origin without changing the surrounding layout flow. TeaCSS exposes it through the rotate-x: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rotate-x:` | numbers such as `45`, `90`, `180`; arbitrary CSS `[value]` (e.g. `[0.5turn]`); variable `$name` (e.g. `$rotateX`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `rotate-x:45`, `rotate-x:[0.5turn]`, `rotate-x:$rotateX` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
