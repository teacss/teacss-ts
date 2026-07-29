# `line-height`

Sets the height of each line box, affecting text rhythm and vertical readability. TeaCSS exposes it through the line-height: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-height:` | theme scale `1x…9x`; named forms `normal`; numbers such as `1`, `1.5`; percentages such as `50%`; lengths such as `24px`; arbitrary CSS `[value]` (e.g. `[1.4]`); variable `$name` (e.g. `$lineHeight`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-height:1`, `line-height:[1.4]`, `line-height:$lineHeight` |
