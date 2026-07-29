# `mask-position`

Controls mask position, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-position: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-position:` | named forms `top`, `bottom`, `left`, `right`, `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; percentages such as `50%`; lengths such as `10px`; arbitrary CSS `[value]` (e.g. `[25%_75%]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-position:top`, `mask-position:[25%_75%]`, `mask-position:$position` |
