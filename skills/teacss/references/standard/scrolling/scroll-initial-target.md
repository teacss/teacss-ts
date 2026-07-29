# `scroll-initial-target`

Marks the element that the nearest scroll container should initially scroll to. TeaCSS exposes it through the scroll-initial-target: token prefix.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scroll-initial-target:` | named forms `none`, `nearest` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `scroll-initial-target:none`, `scroll-initial-target:nearest` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Scroll Snap Level 2 initial target selection has limited browser support.
