# `will-change`

Hints that a property is likely to change soon, letting the browser prepare optimizations carefully. TeaCSS exposes it through the will-change: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `will-change:` | named forms `auto`, `scroll-position`, `contents`, `transform`; arbitrary CSS `[value]` (e.g. `[transform,opacity]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `will-change:auto`, `will-change:[transform,opacity]`, `will-change:scroll-position` |
