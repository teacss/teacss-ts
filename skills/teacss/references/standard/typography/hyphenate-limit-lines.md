# `hyphenate-limit-lines`

Limits how many consecutive lines may end with hyphenated words. TeaCSS exposes it through the hyphenate-limit-lines: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `hyphenate-limit-lines:` | named forms `no-limit`; numbers such as `0`, `1`, `2`; variable `$name` (e.g. `$lines`) | variable `$name` / `$name\|fallback`, CSS-wide keywords | `hyphenate-limit-lines:no-limit`, `hyphenate-limit-lines:$lines`, `hyphenate-limit-lines:0` |
