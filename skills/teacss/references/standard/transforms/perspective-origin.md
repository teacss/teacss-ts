# `perspective-origin`

Sets the origin point used by transforms, changing where rotation, scale, or perspective pivots from. TeaCSS exposes it through the perspective-origin: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `perspective-origin:` | named forms `top`, `bottom`, `left`, `right`, `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[20%_30%]`); variable `$name` (e.g. `$perspectiveOrigin`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `perspective-origin:top`, `perspective-origin:[20%_30%]`, `perspective-origin:$perspectiveOrigin` |
