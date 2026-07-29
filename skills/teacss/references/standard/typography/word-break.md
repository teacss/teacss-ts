# `word-break`

Controls where words may break when text needs to wrap. TeaCSS exposes it through the word-break: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `word-break:` | named forms `normal`, `break-all`, `keep-all`, `auto-phrase`, `manual`; arbitrary CSS `[value]` (e.g. `[break-all]`); variable `$name` (e.g. `$wordBreak`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `word-break:normal`, `word-break:[break-all]`, `word-break:$wordBreak` |
