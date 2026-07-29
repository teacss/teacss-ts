# `background-clip`

Controls background clip, one layer of the element's background painting. TeaCSS exposes it through the bg-clip: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-clip:` | named forms `border-box`, `padding-box`, `content-box`, `text`; arbitrary CSS `[value]` (e.g. `[content-box]`); variable `$name` (e.g. `$clip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-clip:border-box`, `bg-clip:[content-box]`, `bg-clip:$clip` |
