# `font-language-override`

Overrides the OpenType language system tag used for language-specific glyph substitution. TeaCSS exposes it through the font-language-override: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-language-override:` | named forms `normal`; arbitrary CSS `[value]` (e.g. `["SRB"]`); variable `$name` (e.g. `$lang`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-language-override:normal`, `font-language-override:["SRB"]`, `font-language-override:$lang` |
