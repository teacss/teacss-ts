# `text-shadow`

Controls text shadow, one part of inline text layout, decoration, or rendering.

See [shadows composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-shadow:` | theme scale `1x…5x`; named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-shadow:none`, `text-shadow:[0_1px_2px_#0003]`, `text-shadow:$textShadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
- `text-shadow:[0_1px_2px_3px_red_inset]`: `experimental` — CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.
