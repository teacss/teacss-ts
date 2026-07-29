# `interactivity`

Controls whether an element and its subtree participate in user interaction. TeaCSS exposes it through the interactivity: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `interactivity:` | named forms `auto`, `inert`; arbitrary CSS `[value]` (e.g. `[inert]`); variable `$name` (e.g. `$interactivity`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `interactivity:auto`, `interactivity:[inert]`, `interactivity:$interactivity` |
