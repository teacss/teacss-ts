# `block-step-insert`

Chooses where extra rhythm space is inserted around or inside a block. TeaCSS exposes it through the block-step-insert: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `block-step-insert:` | named forms `margin-box`, `padding-box`, `content-box`; arbitrary CSS `[value]` (e.g. `[padding-box]`); variable `$name` (e.g. `$insert`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `block-step-insert:margin-box`, `block-step-insert:[padding-box]`, `block-step-insert:$insert` |
