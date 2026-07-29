# `font-family`

Controls font family, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-family: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-family:` | named forms `sans`, `classic`, `mono`, `serif`, `sans-serif`, `monospace`, `cursive`, `fantasy`, `system-ui`, `ui-serif`, `ui-sans-serif`, `ui-monospace`, `ui-rounded`, `emoji`, `math`, `fangsong`; arbitrary CSS `[value]` (e.g. `[Inter]`); variable `$name` (e.g. `$family`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-family:sans`, `font-family:[Inter]`, `font-family:$family` |
