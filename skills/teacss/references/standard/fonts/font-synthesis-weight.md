# `font-synthesis-weight`

Controls whether the browser may synthesize missing bold faces. TeaCSS exposes it through the font-synthesis-weight: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-synthesis-weight:` | named forms `auto`, `none`; variable `$name` (e.g. `$synthesisWeight`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-synthesis-weight:auto`, `font-synthesis-weight:$synthesisWeight`, `font-synthesis-weight:none` |
