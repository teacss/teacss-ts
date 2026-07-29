# `perspective`

Controls perspective, one part of how CSS transforms alter the element's rendered geometry. TeaCSS exposes it through the perspective: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `perspective:` | named forms `none`; numbers such as `0`, `800`, `1.5`; lengths such as `2rem`; arbitrary CSS `[value]` (e.g. `[800px]`, `[calc(100px_+_1rem)]`); variable `$name` (e.g. `$perspective`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `perspective:none`, `perspective:[800px]`, `perspective:$perspective` |
