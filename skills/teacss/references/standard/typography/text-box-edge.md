# `text-box-edge`

Chooses the font metrics used when text-box trimming removes leading space. TeaCSS exposes it through the text-box-edge: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-box-edge:` | named forms `auto`, `text`, `ideographic`, `ideographic-ink`; arbitrary CSS `[value]` (e.g. `[cap_alphabetic]`); variable `$name` (e.g. `$textBoxEdge`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-box-edge:auto`, `text-box-edge:[cap_alphabetic]`, `text-box-edge:$textBoxEdge` |
