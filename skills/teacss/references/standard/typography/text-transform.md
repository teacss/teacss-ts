# `text-transform`

Controls text transform, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-transform: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-transform:` | named forms `none`, `uppercase`, `lowercase`, `capitalize`, `full-width`, `full-size-kana`, `math-auto`; arbitrary CSS `[value]` (e.g. `[uppercase_full-width]`); variable `$name` (e.g. `$transform`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-transform:none`, `text-transform:[uppercase_full-width]`, `text-transform:$transform` |
