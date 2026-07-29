# `scroll-snap-type`

Controls scroll snap type, one part of scrolling behavior or scrollbar presentation. TeaCSS exposes it through the scroll-snap-type: token prefix.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scroll-snap-type:` | named forms `none`, `x`, `y`, `both`, `block`, `inline`, `x-mandatory`, `y-mandatory`, `both-mandatory`, `block-mandatory`, `inline-mandatory`, `x-proximity`, `y-proximity`, `both-proximity`, `block-proximity`, `inline-proximity` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `scroll-snap-type:none`, `scroll-snap-type:x`, `scroll-snap-type:y` |
