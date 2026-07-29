# `font-size`

Controls font size, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-size: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-size:` | theme scale `1x…9x`; named forms `xx-small`, `x-small`, `small`, `medium`, `large`, `x-large`, `xx-large`, `xxx-large`, `larger`, `smaller`; percentages such as `50%`; lengths such as `20px`, `2rem`, `1.5em`; arbitrary CSS `[value]` (e.g. `[20px]`); variable `$name` (e.g. `$size`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-size:1x`, `font-size:[20px]`, `font-size:$size` |
