# `spatial-navigation-action`

Chooses whether directional navigation in a scroll container moves focus or scrolls. TeaCSS exposes it through the spatial-nav-action: token prefix.

Standard category: [navigations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `spatial-nav-action:` | named forms `auto`, `focus`, `scroll` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `spatial-nav-action:auto`, `spatial-nav-action:focus`, `spatial-nav-action:scroll` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Spatial Navigation properties have limited browser support.
