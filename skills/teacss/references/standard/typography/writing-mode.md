# `writing-mode`

Controls whether text and layout flow horizontally or vertically. TeaCSS exposes it through the writing-mode: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `writing-mode:` | named forms `horizontal-tb`, `vertical-rl`, `vertical-lr`, `sideways-rl`, `sideways-lr`; arbitrary CSS `[value]` (e.g. `[vertical-rl]`); variable `$name` (e.g. `$writingMode`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `writing-mode:horizontal-tb`, `writing-mode:[vertical-rl]`, `writing-mode:$writingMode` |
