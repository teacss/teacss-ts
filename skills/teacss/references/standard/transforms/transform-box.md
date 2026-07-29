# `transform-box`

Controls transform box, one part of how CSS transforms alter the element's rendered geometry. TeaCSS exposes it through the transform-box: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transform-box:` | named forms `border-box`, `content-box`, `fill-box`, `stroke-box`, `view-box`; arbitrary CSS `[value]` (e.g. `[fill-box]`); variable `$name` (e.g. `$transformBox`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transform-box:border-box`, `transform-box:[fill-box]`, `transform-box:$transformBox` |
