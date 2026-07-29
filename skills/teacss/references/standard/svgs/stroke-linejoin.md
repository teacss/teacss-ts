# `stroke-linejoin`

Chooses the shape drawn where SVG stroke segments meet at a corner. TeaCSS exposes it through the stroke-linejoin: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `stroke-linejoin:` | named forms `miter`, `round`, `bevel`, `crop`, `arcs`, `fallback`; arbitrary CSS `[value]` (e.g. `[miter_round]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `stroke-linejoin:miter`, `stroke-linejoin:[miter_round]`, `stroke-linejoin:round` |
