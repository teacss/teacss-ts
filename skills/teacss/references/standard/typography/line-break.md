# `line-break`

Controls line breaking strictness for East Asian typography. TeaCSS exposes it through the line-break: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-break:` | named forms `auto`, `loose`, `normal`, `strict`, `anywhere`; arbitrary CSS `[value]` (e.g. `[strict]`); variable `$name` (e.g. `$lineBreak`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-break:auto`, `line-break:[strict]`, `line-break:$lineBreak` |
