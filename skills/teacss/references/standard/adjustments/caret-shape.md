# `caret-shape`

Chooses the shape of the text insertion caret where the browser supports it. TeaCSS exposes it through the caret-shape: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `caret-shape:` | named forms `auto`, `bar`, `block`, `underscore`; arbitrary CSS `[value]` (e.g. `[bar]`); variable `$name` (e.g. `$caretShape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `caret-shape:auto`, `caret-shape:[bar]`, `caret-shape:$caretShape` |
