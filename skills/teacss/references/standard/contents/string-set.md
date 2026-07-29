# `string-set`

Captures text into a named string that paged media can reuse in running headers or footers. TeaCSS exposes it through the string-set: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `string-set:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[heading_content(text)]`, `[chapter_'_'counter(chapter)]`); variable `$name` (e.g. `$strings`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `string-set:none`, `string-set:[heading_content(text)]`, `string-set:$strings` |
