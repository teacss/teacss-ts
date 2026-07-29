# `font-size-adjust`

Controls font size adjust, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-size-adjust: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-size-adjust:` | named forms `none`, `from-font`; numbers such as `0.5`, `0.6`; arbitrary CSS `[value]` (e.g. `[ex-height_0.5]`); variable `$name` (e.g. `$adjust`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-size-adjust:none`, `font-size-adjust:[ex-height_0.5]`, `font-size-adjust:$adjust` |
