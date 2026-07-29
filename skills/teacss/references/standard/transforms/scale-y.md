# `scale-y`

Scales an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the scale-y: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scale-y:` | numbers such as `50`, `75`, `90`; arbitrary CSS `[value]` (e.g. `[1.25]`); variable `$name` (e.g. `$scaleY`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `scale-y:50`, `scale-y:[1.25]`, `scale-y:$scaleY` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
