# `flex`

Controls flex, one part of how flex containers or flex items distribute space. TeaCSS exposes it through the flex: token prefix.

Standard category: [flexbox](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `flex:` | named forms `none`, `auto`; numbers such as `1`, `2`; arbitrary CSS `[value]` (e.g. `[2_2_0%]`); variable `$name` (e.g. `$x`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `flex:1`, `flex:[2_2_0%]`, `flex:$x` |

## Notes

- Rule kind: `shorthand`
