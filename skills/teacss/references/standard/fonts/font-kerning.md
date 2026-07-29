# `font-kerning`

Controls font kerning, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-kerning: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-kerning:` | named forms `auto`, `normal`, `none`; arbitrary CSS `[value]` (e.g. `[auto]`); variable `$name` (e.g. `$kerning`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-kerning:auto`, `font-kerning:[auto]`, `font-kerning:$kerning` |
