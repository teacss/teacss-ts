# `animation-direction`

Controls animation direction, one part of how CSS animations run over time. TeaCSS exposes it through the animation-direction: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-direction:` | named forms `normal`, `reverse`, `alternate`, `alternate-reverse`; arbitrary CSS `[value]` (e.g. `[normal,_reverse]`); variable `$name` (e.g. `$direction`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-direction:normal`, `animation-direction:[normal,_reverse]`, `animation-direction:$direction` |
