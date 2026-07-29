# `skew-x`

Skews an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the skew-x: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `skew-x:` | numbers such as `3`, `6`, `12`; arbitrary CSS `[value]` (e.g. `[0.5turn]`); variable `$name` (e.g. `$skewX`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `skew-x:3`, `skew-x:[0.5turn]`, `skew-x:$skewX` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
