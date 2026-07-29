# `transition-duration`

Controls transition duration, one part of how property changes animate between states. TeaCSS exposes it through the transition-duration: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition-duration:` | numbers such as `0`, `75`, `100`; arbitrary CSS `[value]` (e.g. `[250ms]`); variable `$name` (e.g. `$duration`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition-duration:0`, `transition-duration:[250ms]`, `transition-duration:$duration` |
