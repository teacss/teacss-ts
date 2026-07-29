# `border-image-source`

Controls border image source, one part of the border drawn around the element. TeaCSS exposes it through the border-image-source: token prefix.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-image-source:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[url(star.png)]`, `[linear-gradient(red,blue)]`); variable `$name` (e.g. `$source`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-image-source:none`, `border-image-source:[url(star.png)]`, `border-image-source:$source` |
