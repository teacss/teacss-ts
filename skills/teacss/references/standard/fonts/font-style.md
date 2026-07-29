# `font-style`

Sets the visual style used by font. TeaCSS exposes it through the font-style: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-style:` | named forms `normal`, `italic`, `oblique`; arbitrary CSS `[value]` (e.g. `[oblique_14deg]`); variable `$name` (e.g. `$style`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-style:normal`, `font-style:[oblique_14deg]`, `font-style:$style` |
