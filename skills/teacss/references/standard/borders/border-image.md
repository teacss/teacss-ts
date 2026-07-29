# `border-image`

Controls border image, one part of the border drawn around the element. TeaCSS exposes it through the border-image: token prefix.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-image:` | arbitrary CSS `[value]` (e.g. `[url(star.png)_30_round]`, `[linear-gradient(red,blue)_1]`); variable `$name` (e.g. `$image`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-image:[url(star.png)_30_round]`, `border-image:$image`, `border-image:[linear-gradient(red,blue)_1]` |
