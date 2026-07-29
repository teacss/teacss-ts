# `backface-visibility`

Controls backface visibility, one part of how CSS transforms alter the element's rendered geometry. TeaCSS exposes it through the backface-vis: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `backface-vis:` | named forms `visible`, `hidden`; arbitrary CSS `[value]` (e.g. `[visible]`); variable `$name` (e.g. `$backfaceVisibility`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `backface-vis:visible`, `backface-vis:[visible]`, `backface-vis:$backfaceVisibility` |
