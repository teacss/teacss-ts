# `view-transition-class`

Assigns one or more classes to generated view-transition pseudo-elements. TeaCSS exposes it through the view-transition-class: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `view-transition-class:` | named forms `none`, `card`; arbitrary CSS `[value]` (e.g. `[card_featured]`); variable `$name` (e.g. `$viewTransitionClass`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `view-transition-class:none`, `view-transition-class:[card_featured]`, `view-transition-class:$viewTransitionClass` |
