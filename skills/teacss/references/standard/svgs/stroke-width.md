# `stroke-width`

Sets the width used by stroke. TeaCSS exposes it through the stroke-width: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `stroke-width:` | named forms `thin`, `medium`, `thick`; numbers such as `0`, `1`, `2`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[2px]`, `[thin,_2px,_10%]`); variable `$name` (e.g. `$strokeWidth`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `stroke-width:0`, `stroke-width:1/2`, `stroke-width:[2px]` |
