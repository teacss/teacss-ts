# `hyphenate-limit-last`

Controls whether hyphenation is allowed on the last line of a column, page, or spread. TeaCSS exposes it through the hyphenate-limit-last: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `hyphenate-limit-last:` | named forms `none`, `always`, `column`, `page`, `spread`; arbitrary CSS `[value]` (e.g. `[spread]`); variable `$name` (e.g. `$last`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `hyphenate-limit-last:none`, `hyphenate-limit-last:[spread]`, `hyphenate-limit-last:$last` |
