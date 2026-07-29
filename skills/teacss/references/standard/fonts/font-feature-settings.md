# `font-feature-settings`

Controls font feature settings, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-feature: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-feature:` | named forms `normal`; arbitrary CSS `[value]` (e.g. `["liga"_1]`, `["smcp"]`, `["tnum"]`); variable `$name` (e.g. `$features`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-feature:normal`, `font-feature:["liga"_1]`, `font-feature:$features` |
