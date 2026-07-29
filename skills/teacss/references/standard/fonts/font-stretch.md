# `font-stretch`

Controls font stretch, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-stretch: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-stretch:` | named forms `normal`, `ultra-condensed`, `extra-condensed`, `condensed`, `semi-condensed`, `semi-expanded`, `expanded`, `extra-expanded`, `ultra-expanded`; arbitrary CSS `[value]` (e.g. `[75%]`); variable `$name` (e.g. `$stretch`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-stretch:normal`, `font-stretch:[75%]`, `font-stretch:$stretch` |
