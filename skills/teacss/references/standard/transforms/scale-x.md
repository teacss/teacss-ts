# `scale-x`

Scales an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the scale-x: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scale-x:` | numbers such as `50`, `75`, `90`; arbitrary CSS `[value]` (e.g. `[1.25]`); variable `$name` (e.g. `$scaleX`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `scale-x:50`, `scale-x:[1.25]`, `scale-x:$scaleX` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
