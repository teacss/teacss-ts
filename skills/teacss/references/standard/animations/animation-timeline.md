# `animation-timeline`

Controls animation timeline, one part of how CSS animations run over time. TeaCSS exposes it through the animation-timeline: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-timeline:` | named forms `auto`, `none`, `--reveal`; arbitrary CSS `[value]` (e.g. `[scroll()]`, `[view()]`); variable `$name` (e.g. `$timeline`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-timeline:auto`, `animation-timeline:[scroll()]`, `animation-timeline:$timeline` |
