# `skew`

Skews an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the skew: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `skew:` | numbers such as `3`, `6`, `12`; arbitrary CSS `[value]` (e.g. `[12deg_6deg]`); variable `$name` (e.g. `$skew`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `skew:3`, `skew:[12deg_6deg]`, `skew:$skew` |

## Notes

- Rule kind: `composer`
