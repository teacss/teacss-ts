# `hyphenate-limit-chars`

Sets how many characters must remain around hyphenation points before a word may be split. TeaCSS exposes it through the hyphenate-limit-chars: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `hyphenate-limit-chars:` | named forms `auto`; numbers such as `0`, `2`, `6`; arbitrary CSS `[value]` (e.g. `[auto_3_4]`); variable `$name` (e.g. `$chars`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `hyphenate-limit-chars:auto`, `hyphenate-limit-chars:[auto_3_4]`, `hyphenate-limit-chars:$chars` |
