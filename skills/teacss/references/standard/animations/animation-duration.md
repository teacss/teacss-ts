# `animation-duration`

Controls animation duration, one part of how CSS animations run over time. TeaCSS exposes it through the animation-duration: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-duration:` | named forms `auto`; numbers such as `0`, `200`, `300`; arbitrary CSS `[value]` (e.g. `[2s]`); variable `$name` (e.g. `$duration`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-duration:auto`, `animation-duration:[2s]`, `animation-duration:$duration` |
