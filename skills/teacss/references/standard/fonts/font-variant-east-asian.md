# `font-variant-east-asian`

Controls font variant east asian, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-east-asian: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-east-asian:` | named forms `normal`, `jis78`, `jis83`, `jis90`, `jis04`, `simplified`, `traditional`, `full-width`, `proportional-width`, `ruby`; arbitrary CSS `[value]` (e.g. `[jis83_full-width]`); variable `$name` (e.g. `$eastAsian`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-east-asian:normal`, `font-variant-east-asian:[jis83_full-width]`, `font-variant-east-asian:$eastAsian` |
