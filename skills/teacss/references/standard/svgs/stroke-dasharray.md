# `stroke-dasharray`

Sets the dash and gap pattern used to draw an SVG stroke. TeaCSS exposes it through the stroke-dasharray: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `stroke-dasharray:` | named forms `none`; numbers such as `1`, `2`, `3`; arbitrary CSS `[value]` (e.g. `[4px_2px]`); variable `$name` (e.g. `$dasharray`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `stroke-dasharray:none`, `stroke-dasharray:[4px_2px]`, `stroke-dasharray:$dasharray` |
