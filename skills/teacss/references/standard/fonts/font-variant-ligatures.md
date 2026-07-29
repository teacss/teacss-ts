# `font-variant-ligatures`

Controls font variant ligatures, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-ligatures: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-ligatures:` | named forms `normal`, `none`, `common-ligatures`, `no-common-ligatures`, `discretionary-ligatures`, `no-discretionary-ligatures`, `historical-ligatures`, `no-historical-ligatures`, `contextual`, `no-contextual`; arbitrary CSS `[value]` (e.g. `[common-ligatures_no-contextual]`); variable `$name` (e.g. `$ligatures`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-ligatures:normal`, `font-variant-ligatures:[common-ligatures_no-contextual]`, `font-variant-ligatures:$ligatures` |
