# `text-decoration-line`

Chooses which decoration lines, such as underline or line-through, are drawn. TeaCSS exposes it through the decoration-line: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-line:` | named forms `underline`, `overline`, `line-through`, `spelling-error`, `grammar-error`, `none`; arbitrary CSS `[value]` (e.g. `[underline_overline]`); variable `$name` (e.g. `$line`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-line:underline`, `decoration-line:[underline_overline]`, `decoration-line:$line` |
