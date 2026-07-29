# `inset-shadow`

Adds inset shadow layers inside the element's box. TeaCSS exposes it through the inset-shadow: token prefix.

Standard category: [shadows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `inset-shadow:` | theme scale `1x…3x`; named forms `none`, `px`; arbitrary CSS `[value]` (e.g. `[inset_0_2px_4px_#0003]`); variable `$name` (e.g. `$insetShadow`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `inset-shadow:none`, `inset-shadow:[inset_0_2px_4px_#0003]`, `inset-shadow:$insetShadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
