# `text-shadow`

Controls text shadow, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-shadow: token prefix.

Standard category: [shadows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-shadow:` | theme scale `1x…5x`; named forms `none`; arbitrary CSS `[value]` (e.g. `[0_1px_2px_#0003]`, `[0_1px_2px_3px_red_inset]`); variable `$name` (e.g. `$textShadow`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-shadow:none`, `text-shadow:[0_1px_2px_#0003]`, `text-shadow:$textShadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
- `text-shadow:[0_1px_2px_3px_red_inset]`: `experimental` — CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.
