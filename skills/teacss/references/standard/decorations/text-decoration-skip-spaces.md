# `text-decoration-skip-spaces`

Controls whether text decoration lines skip spaces at line starts, ends, or throughout. TeaCSS exposes it through the decoration-skip-spaces: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-skip-spaces:` | named forms `none`, `all`, `start`, `end`; arbitrary CSS `[value]` (e.g. `[start_end]`); variable `$name` (e.g. `$skip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-skip-spaces:none`, `decoration-skip-spaces:[start_end]`, `decoration-skip-spaces:$skip` |
