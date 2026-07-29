# `scale`

Scales an element visually along one or more axes without changing the surrounding layout flow. TeaCSS exposes it through the scale: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scale:` | named forms `none`; numbers such as `50`, `100`, `150`; arbitrary CSS `[value]` (e.g. `[1.25]`, `[1.25_0.75]`, `[1.25_0.75_1]`); variable `$name` (e.g. `$scale`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `scale:none`, `scale:[1.25]`, `scale:$scale` |

## Notes

- Rule kind: `mixed`
- Token kinds: `direct`, `composer`
