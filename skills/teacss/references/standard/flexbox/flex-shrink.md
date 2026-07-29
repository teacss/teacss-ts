# `flex-shrink`

Controls flex shrink, one part of how flex containers or flex items distribute space. TeaCSS exposes it through the flex-shrink: token prefix.

Standard category: [flexbox](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `flex-shrink:` | numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[--factor]`); variable `$name` (e.g. `$factor`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `flex-shrink:0`, `flex-shrink:[--factor]`, `flex-shrink:$factor` |
