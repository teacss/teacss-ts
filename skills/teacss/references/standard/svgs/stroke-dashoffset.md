# `stroke-dashoffset`

Shifts the starting point of an SVG stroke dash pattern. TeaCSS exposes it through the stroke-dashoffset: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `stroke-dashoffset:` | numbers such as `0`, `-2`, `1`; arbitrary CSS `[value]` (e.g. `[2px]`); variable `$name` (e.g. `$dashoffset`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `stroke-dashoffset:0`, `stroke-dashoffset:[2px]`, `stroke-dashoffset:$dashoffset` |
