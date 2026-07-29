# `object-position`

Positions replaced content inside its content box when it does not fill the box exactly. TeaCSS exposes it through the object-position: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `object-position:` | named forms `top`, `bottom`, `left`, `right`, `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[25%_75%]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `object-position:top`, `object-position:[25%_75%]`, `object-position:bottom` |
