# `background-repeat`

Controls background repeat, one layer of the element's background painting. TeaCSS exposes it through the bg-repeat: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-repeat:` | named forms `repeat`, `repeat-x`, `repeat-y`, `no-repeat`, `space`, `round`; arbitrary CSS `[value]` (e.g. `[repeat_space]`); variable `$name` (e.g. `$repeat`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-repeat:repeat`, `bg-repeat:[repeat_space]`, `bg-repeat:$repeat` |
