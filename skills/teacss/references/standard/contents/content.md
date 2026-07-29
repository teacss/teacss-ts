# `content`

Sets generated content for pseudo-elements, such as labels, icons, or quoted strings. TeaCSS exposes it through the content: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `content:` | named forms `normal`, `none`, `open-quote`, `close-quote`, `no-open-quote`, `no-close-quote`, `empty`; arbitrary CSS `[value]` (e.g. `[attr(data-label)]`); variable `$name` (e.g. `$content`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `content:normal`, `content:[attr(data-label)]`, `content:$content` |
