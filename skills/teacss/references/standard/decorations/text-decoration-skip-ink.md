# `text-decoration-skip-ink`

Controls text decoration skip ink, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the decoration-skip-ink: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-skip-ink:` | named forms `auto`, `none`, `all`; arbitrary CSS `[value]` (e.g. `[auto]`); variable `$name` (e.g. `$skip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-skip-ink:auto`, `decoration-skip-ink:[auto]`, `decoration-skip-ink:$skip` |
