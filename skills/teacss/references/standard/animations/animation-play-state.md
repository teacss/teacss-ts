# `animation-play-state`

Controls animation play state, one part of how CSS animations run over time. TeaCSS exposes it through the animation-play: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-play:` | named forms `paused`, `running`; arbitrary CSS `[value]` (e.g. `[running,_paused]`); variable `$name` (e.g. `$playState`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-play:paused`, `animation-play:[running,_paused]`, `animation-play:$playState` |
