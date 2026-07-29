# `view-transition-scope`

Limits the scope that contributes to a View Transition. TeaCSS exposes it through the view-transition-scope: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `view-transition-scope:` | named forms `none`, `all`; arbitrary CSS `[value]` (e.g. `[none]`); variable `$name` (e.g. `$viewTransitionScope`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `view-transition-scope:none`, `view-transition-scope:[none]`, `view-transition-scope:$viewTransitionScope` |

## Notes

- Tier: `experimental`
- Browser gate: CSS View Transitions Level 2 scoped transitions have limited browser support.
