# `skew-y`

Skews an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the skew-y: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `skew-y:` | numbers such as `3`, `6`, `12`; arbitrary CSS `[value]` (e.g. `[0.5turn]`); variable `$name` (e.g. `$skewY`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `skew-y:3`, `skew-y:[0.5turn]`, `skew-y:$skewY` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
