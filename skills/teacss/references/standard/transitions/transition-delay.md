# `transition-delay`

Controls transition delay, one part of how property changes animate between states. TeaCSS exposes it through the transition-delay: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition-delay:` | numbers such as `0`, `-75`, `75`; arbitrary CSS `[value]` (e.g. `[calc(1s_-_200ms)]`); variable `$name` (e.g. `$delay`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition-delay:0`, `transition-delay:[calc(1s_-_200ms)]`, `transition-delay:$delay` |
