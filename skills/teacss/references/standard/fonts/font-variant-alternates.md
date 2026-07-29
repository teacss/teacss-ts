# `font-variant-alternates`

Controls font variant alternates, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-alternates: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-alternates:` | named forms `normal`, `historical-forms`; arbitrary CSS `[value]` (e.g. `[styleset(my-set)]`); variable `$name` (e.g. `$alternates`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-alternates:normal`, `font-variant-alternates:[styleset(my-set)]`, `font-variant-alternates:$alternates` |
