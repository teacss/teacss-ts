# `scale-z`

Scales an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the scale-z: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scale-z:` | numbers such as `50`, `75`, `90`; arbitrary CSS `[value]` (e.g. `[1.25]`); variable `$name` (e.g. `$scaleZ`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `scale-z:50`, `scale-z:[1.25]`, `scale-z:$scaleZ` |

## Notes

- Tier: `advanced`
- Rule kind: `composer`
