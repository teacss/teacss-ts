# `print-color-adjust`

Controls whether the browser may simplify colors and backgrounds for printing. TeaCSS exposes it through the print-color-adjust: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `print-color-adjust:` | named forms `economy`, `exact`; arbitrary CSS `[value]` (e.g. `[exact]`); variable `$name` (e.g. `$printColorAdjust`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `print-color-adjust:economy`, `print-color-adjust:[exact]`, `print-color-adjust:$printColorAdjust` |
