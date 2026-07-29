# `shape-outside`

Defines the shape that inline content wraps around for a floated element. TeaCSS exposes it through the shape-outside: token prefix.

Standard category: [wrapping](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `shape-outside:` | named forms `none`, `margin-box`, `border-box`, `padding-box`, `content-box`; arbitrary CSS `[value]` (e.g. `[circle(50%)]`, `[url(mask.png)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `shape-outside:none`, `shape-outside:[circle(50%)]`, `shape-outside:margin-box` |
