# `resize`

Controls whether the user can resize an element and along which axis. TeaCSS exposes it through the resize: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `resize:` | named forms `none`, `both`, `horizontal`, `vertical`, `block`, `inline`; arbitrary CSS `[value]` (e.g. `[block]`); variable `$name` (e.g. `$resize`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `resize:none`, `resize:[block]`, `resize:$resize` |
