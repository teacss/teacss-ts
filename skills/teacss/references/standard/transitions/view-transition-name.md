# `view-transition-name`

Names an element for the View Transitions API so old and new states can be matched. TeaCSS exposes it through the view-transition-name: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `view-transition-name:` | named forms `none`, `auto`, `match-element`, `header`; arbitrary CSS `[value]` (e.g. `[hero-card]`); variable `$name` (e.g. `$viewTransitionName`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `view-transition-name:none`, `view-transition-name:[hero-card]`, `view-transition-name:$viewTransitionName` |

## Notes

- `view-transition-name:auto`: `experimental` — CSS View Transitions Level 2 automatic naming has limited browser support.
