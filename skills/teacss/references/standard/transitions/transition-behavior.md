# `transition-behavior`

Controls transition behavior, one part of how property changes animate between states. TeaCSS exposes it through the transition-behavior: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition-behavior:` | named forms `normal`, `allow-discrete`; arbitrary CSS `[value]` (e.g. `[normal,_allow-discrete]`); variable `$name` (e.g. `$behavior`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition-behavior:normal`, `transition-behavior:[normal,_allow-discrete]`, `transition-behavior:$behavior` |
