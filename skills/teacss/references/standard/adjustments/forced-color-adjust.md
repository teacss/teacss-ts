# `forced-color-adjust`

Controls whether forced-colors mode may override the element's colors for accessibility. TeaCSS exposes it through the forced-color-adjust: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `forced-color-adjust:` | named forms `auto`, `none`, `preserve-parent-color`; arbitrary CSS `[value]` (e.g. `[preserve-parent-color]`); variable `$name` (e.g. `$forcedColorAdjust`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `forced-color-adjust:auto`, `forced-color-adjust:[preserve-parent-color]`, `forced-color-adjust:$forcedColorAdjust` |
