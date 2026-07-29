# `ruby-merge`

Controls whether adjacent ruby annotations stay separate or merge across bases. TeaCSS exposes it through the ruby-merge: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `ruby-merge:` | named forms `separate`, `merge`, `auto`; arbitrary CSS `[value]` (e.g. `[merge]`); variable `$name` (e.g. `$merge`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `ruby-merge:separate`, `ruby-merge:[merge]`, `ruby-merge:$merge` |
