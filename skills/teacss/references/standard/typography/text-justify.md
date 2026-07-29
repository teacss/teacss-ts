# `text-justify`

Controls text justify, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-justify: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-justify:` | named forms `auto`, `none`, `inter-word`, `inter-character`, `ruby`, `no-compress`; arbitrary CSS `[value]` (e.g. `[auto]`); variable `$name` (e.g. `$justify`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-justify:auto`, `text-justify:[auto]`, `text-justify:$justify` |
