# `transform`

Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow. TeaCSS exposes it through the transform: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transform:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[translateX(6px)_rotate(12deg)_scale(1.1)]`); variable `$name` (e.g. `$transform`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transform:none`, `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`, `transform:$transform` |
