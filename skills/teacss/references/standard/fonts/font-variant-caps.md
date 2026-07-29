# `font-variant-caps`

Controls font variant caps, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-caps: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-caps:` | named forms `normal`, `small-caps`, `all-small-caps`, `petite-caps`, `all-petite-caps`, `unicase`, `titling-caps`; arbitrary CSS `[value]` (e.g. `[all-small-caps]`); variable `$name` (e.g. `$caps`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-caps:normal`, `font-variant-caps:[all-small-caps]`, `font-variant-caps:$caps` |
