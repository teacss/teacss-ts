# `reading-order`

Moves a child within its parent's reading flow without changing visual layout. TeaCSS exposes it through the reading-order: token prefix.

Standard category: [navigations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `reading-order:` | numbers such as `-1`, `0`, `1`; variable `$name` (e.g. `$order`) | variable `$name` / `$name\|fallback`, CSS-wide keywords | `reading-order:-1`, `reading-order:$order`, `reading-order:0` |
