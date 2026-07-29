# `animation-timing-function`

Controls animation timing function, one part of how CSS animations run over time. TeaCSS exposes it through the animation-timing: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-timing:` | named forms `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `step-start`, `step-end`, `accelerate`, `decelerate`, `smooth`, `tooltip`; arbitrary CSS `[value]` (e.g. `[cubic-bezier(.2,0,.1,1)]`, `[steps(4,end)]`); variable `$name` (e.g. `$timing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-timing:linear`, `animation-timing:[cubic-bezier(.2,0,.1,1)]`, `animation-timing:$timing` |
