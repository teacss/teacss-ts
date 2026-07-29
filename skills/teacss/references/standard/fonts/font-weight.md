# `font-weight`

Controls font weight, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-weight: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-weight:` | theme scale `1x…9x`; named forms `normal`, `bold`, `bolder`, `lighter`; numbers such as `600`; arbitrary CSS `[value]` (e.g. `[350]`); variable `$name` (e.g. `$weight`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-weight:1x`, `font-weight:[350]`, `font-weight:$weight` |
