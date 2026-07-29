# `color-scheme`

Advertises which color schemes this subtree supports for native UI and form controls. TeaCSS exposes it through the color-scheme: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `color-scheme:` | named forms `normal`, `dark`, `light`, `light-dark`, `dark-light`, `only-dark`, `only-light`; arbitrary CSS `[value]` (e.g. `[light_dark_only]`); variable `$name` (e.g. `$colorScheme`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `color-scheme:normal`, `color-scheme:[light_dark_only]`, `color-scheme:$colorScheme` |
