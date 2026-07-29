# `rotate`

Rotates an element visually around its transform origin without changing the surrounding layout flow. TeaCSS exposes it through the rotate: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rotate:` | named forms `none`; numbers such as `0`, `45`, `90`; arbitrary CSS `[value]` (e.g. `[x_45deg]`, `[1_0_0_45deg]`); variable `$name` (e.g. `$rotate`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rotate:none`, `rotate:[x_45deg]`, `rotate:$rotate` |
