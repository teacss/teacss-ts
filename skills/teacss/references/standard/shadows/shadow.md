# `shadow`

Adds a themed or complete outer-shadow layer to TeaCSS's composed box-shadow stack. TeaCSS exposes it through the shadow: token prefix.

Standard category: [shadows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `shadow:` | theme scale `1x…6x`; named forms `none`, `px`; arbitrary CSS `[value]` (e.g. `[0_6px_18px_#0003]`); variable `$name` (e.g. `$shadow`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `shadow:none`, `shadow:[0_6px_18px_#0003]`, `shadow:$shadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
