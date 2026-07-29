# `font-variation-settings`

Controls font variation settings, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variation: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variation:` | named forms `normal`; arbitrary CSS `[value]` (e.g. `["wght"_700]`, `["wght"_300]`, `["opsz"_48]`); variable `$name` (e.g. `$axes`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variation:normal`, `font-variation:["wght"_700]`, `font-variation:$axes` |
