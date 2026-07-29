# `border-boundary`

Constrains border drawing to a parent or round display boundary. TeaCSS exposes it through the border-boundary: token prefix.

Standard category: [wrapping](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-boundary:` | named forms `none`, `parent`, `display`; variable `$name` (e.g. `$mode`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-boundary:none`, `border-boundary:$mode`, `border-boundary:parent` |
