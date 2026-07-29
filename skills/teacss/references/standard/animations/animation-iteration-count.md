# `animation-iteration-count`

Controls animation iteration count, one part of how CSS animations run over time. TeaCSS exposes it through the animation-iteration: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-iteration:` | named forms `infinite`; numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[2,_infinite]`); variable `$name` (e.g. `$iterations`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-iteration:infinite`, `animation-iteration:[2,_infinite]`, `animation-iteration:$iterations` |
