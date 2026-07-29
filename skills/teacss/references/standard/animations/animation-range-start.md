# `animation-range-start`

Controls animation range start, one part of how CSS animations run over time. TeaCSS exposes it through the animation-range-start: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-range-start:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `10%`; arbitrary CSS `[value]` (e.g. `[entry_20%]`); variable `$name` (e.g. `$rangeStart`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-range-start:normal`, `animation-range-start:[entry_20%]`, `animation-range-start:$rangeStart` |
