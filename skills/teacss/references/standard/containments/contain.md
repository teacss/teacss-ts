# `contain`

Limits how much the element's layout, paint, size, and style work can affect the rest of the page. TeaCSS exposes it through the contain: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `contain:` | named forms `none`, `strict`, `content`, `size`, `inline-size`, `layout`, `style`, `paint` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `contain:none`, `contain:strict`, `contain:content` |
