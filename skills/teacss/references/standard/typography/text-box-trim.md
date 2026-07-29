# `text-box-trim`

Trims leading space from the start or end edge of a text box. TeaCSS exposes it through the text-box-trim: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-box-trim:` | named forms `none`, `trim-start`, `trim-end`, `trim-both`; arbitrary CSS `[value]` (e.g. `[trim-start]`); variable `$name` (e.g. `$textBoxTrim`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-box-trim:none`, `text-box-trim:[trim-start]`, `text-box-trim:$textBoxTrim` |
