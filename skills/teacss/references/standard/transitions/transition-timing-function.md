# `transition-timing-function`

Controls transition timing function, one part of how property changes animate between states. TeaCSS exposes it through the transition-timing: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition-timing:` | named forms `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `step-start`, `step-end`, `accelerate`, `decelerate`, `smooth`, `tooltip`; arbitrary CSS `[value]` (e.g. `[cubic-bezier(.2,0,.1,1)]`, `[steps(4,end)]`); variable `$name` (e.g. `$timing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition-timing:linear`, `transition-timing:[cubic-bezier(.2,0,.1,1)]`, `transition-timing:$timing` |
