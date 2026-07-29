# `font-variant-numeric`

Controls font variant numeric, one part of text face selection or glyph rendering. TeaCSS exposes it through the font-variant-numeric: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-variant-numeric:` | named forms `normal`, `ordinal`, `slashed-zero`, `lining-nums`, `oldstyle-nums`, `proportional-nums`, `tabular-nums`, `diagonal-fractions`, `stacked-fractions`; arbitrary CSS `[value]` (e.g. `[lining-nums_tabular-nums]`); variable `$name` (e.g. `$numeric`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-variant-numeric:normal`, `font-variant-numeric:[lining-nums_tabular-nums]`, `font-variant-numeric:$numeric` |
