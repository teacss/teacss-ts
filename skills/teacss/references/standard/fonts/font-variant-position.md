# `font-variant-position`

Controls font variant position, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-position: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-position:` | named forms `normal`, `sub`, `super`; arbitrary CSS `[value]` (e.g. `[sub]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-position:normal`, `font-variant-position:[sub]`, `font-variant-position:$position` |
