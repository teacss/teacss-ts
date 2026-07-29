# `hyphens`

Controls whether words may be hyphenated when they wrap across lines. TeaCSS exposes it through the hyphens: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `hyphens:` | named forms `none`, `manual`, `auto`; arbitrary CSS `[value]` (e.g. `[manual]`); variable `$name` (e.g. `$hyphens`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `hyphens:none`, `hyphens:[manual]`, `hyphens:$hyphens` |
