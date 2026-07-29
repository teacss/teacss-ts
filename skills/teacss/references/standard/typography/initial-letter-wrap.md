# `initial-letter-wrap`

Controls whether text wraps against the rectangular or glyph shape of an initial letter. TeaCSS exposes it through the initial-letter-wrap: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `initial-letter-wrap:` | named forms `none`, `first`, `all`, `grid`; percentages such as `-40%`; arbitrary CSS `[value]` (e.g. `[0.1em]`); variable `$name` (e.g. `$initialLetterWrap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `initial-letter-wrap:none`, `initial-letter-wrap:[0.1em]`, `initial-letter-wrap:$initialLetterWrap` |
