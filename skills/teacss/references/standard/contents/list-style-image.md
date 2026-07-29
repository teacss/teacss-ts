# `list-style-image`

Uses an image as the marker for list items. TeaCSS exposes it through the list-style-image: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `list-style-image:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[url(checkmark.png)]`); variable `$name` (e.g. `$markerImage`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `list-style-image:none`, `list-style-image:[url(checkmark.png)]`, `list-style-image:$markerImage` |
