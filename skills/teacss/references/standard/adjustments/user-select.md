# `user-select`

Controls user select, changing how users can interact with the element. TeaCSS exposes it through the user-select: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `user-select:` | named forms `auto`, `text`, `none`, `contain`, `all`; arbitrary CSS `[value]` (e.g. `[contain]`); variable `$name` (e.g. `$userSelect`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `user-select:auto`, `user-select:[contain]`, `user-select:$userSelect` |
