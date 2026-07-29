# `block-step-size`

Sets the rhythm step used to round a block's outer height. TeaCSS exposes it through the block-step-size: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `block-step-size:` | named forms `none`; numbers such as `0`, `6`; lengths such as `24px`; arbitrary CSS `[value]` (e.g. `[calc(1lh+4px)]`); variable `$name` (e.g. `$step`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `block-step-size:none`, `block-step-size:[calc(1lh+4px)]`, `block-step-size:$step` |
