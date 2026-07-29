# `aspect-ratio`

Sets the preferred ratio between an element's width and height, so media boxes and cards keep a stable shape. TeaCSS exposes it through the aspect-ratio: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `aspect-ratio:` | named forms `auto`, `square`, `video`; arbitrary CSS `[value]` (e.g. `[auto_16/9]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `aspect-ratio:auto`, `aspect-ratio:[auto_16/9]`, `aspect-ratio:square` |
