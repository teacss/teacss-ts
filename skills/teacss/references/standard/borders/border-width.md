# `border-width`

Sets the thickness of the border line. TeaCSS exposes it through several token prefixes, including the border-width:, border-t-width:, and border-r-width: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-width:`, `border-t-width:`, `border-r-width:`, `border-b-width:`, `border-l-width:`, `border-x-width:`, `border-y-width:`, `border-a-width:`, `border-c-width:`, `border-s-width:`, `border-e-width:`, `border-u-width:`, `border-n-width:` | theme scale `1x…9x`; numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[3px]`); variable `$name` (e.g. `$width`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-width:0`, `border-width:[3px]`, `border-width:$width` |
