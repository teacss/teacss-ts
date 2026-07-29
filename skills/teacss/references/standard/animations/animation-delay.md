# `animation-delay`

Controls animation delay, one part of how CSS animations run over time. TeaCSS exposes it through the animation-delay: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-delay:` | numbers such as `0`, `-200`, `200`; arbitrary CSS `[value]` (e.g. `[calc(1s_-_200ms)]`); variable `$name` (e.g. `$delay`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-delay:0`, `animation-delay:[calc(1s_-_200ms)]`, `animation-delay:$delay` |
