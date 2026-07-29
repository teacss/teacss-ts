# `font-synthesis-style`

Controls whether the browser may synthesize missing italic or oblique faces. TeaCSS exposes it through the font-synthesis-style: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-synthesis-style:` | named forms `auto`, `none`, `oblique-only`; variable `$name` (e.g. `$synthesisStyle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-synthesis-style:auto`, `font-synthesis-style:$synthesisStyle`, `font-synthesis-style:none` |
