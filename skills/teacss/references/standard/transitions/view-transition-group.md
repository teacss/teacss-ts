# `view-transition-group`

Controls how an element participates in View Transition grouping. TeaCSS exposes it through the view-transition-group: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `view-transition-group:` | named forms `normal`, `contain`, `nearest`, `gallery`; arbitrary CSS `[value]` (e.g. `[gallery]`); variable `$name` (e.g. `$viewTransitionGroup`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `view-transition-group:normal`, `view-transition-group:[gallery]`, `view-transition-group:$viewTransitionGroup` |
