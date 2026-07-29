# `line-height-step`

Rounds line boxes up to a fixed vertical rhythm step. TeaCSS exposes it through the line-height-step: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-height-step:` | numbers such as `0`, `6`; lengths such as `24px`; arbitrary CSS `[value]` (e.g. `[calc(1lh+4px)]`); variable `$name` (e.g. `$step`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-height-step:0`, `line-height-step:[calc(1lh+4px)]`, `line-height-step:$step` |
