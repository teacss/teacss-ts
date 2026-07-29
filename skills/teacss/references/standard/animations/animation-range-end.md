# `animation-range-end`

Controls animation range end, one part of how CSS animations run over time. TeaCSS exposes it through the animation-range-end: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-range-end:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `90%`; arbitrary CSS `[value]` (e.g. `[exit_80%]`); variable `$name` (e.g. `$rangeEnd`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-range-end:normal`, `animation-range-end:[exit_80%]`, `animation-range-end:$rangeEnd` |
