# `animation-composition`

Controls animation composition, one part of how CSS animations run over time. TeaCSS exposes it through the animation-composition: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-composition:` | named forms `replace`, `add`, `accumulate`; arbitrary CSS `[value]` (e.g. `[replace,_add]`); variable `$name` (e.g. `$composition`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-composition:replace`, `animation-composition:[replace,_add]`, `animation-composition:$composition` |
