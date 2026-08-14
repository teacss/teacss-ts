# `text-shadow`

Controls text shadow, one part of inline text layout, decoration, or rendering.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-shadow:` | theme scale `1x…5x`; named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-shadow:none`, `text-shadow:[0_1px_2px_#0003]`, `text-shadow:$textShadow` |

## Notes

- Theme size tokens do not accept `/opacity`. Set opacity through an explicit
  color, for example `text-shadow:2x text-shadow-color:black/50`.
- `text-shadow:[0_1px_2px_3px_red_inset]`: `experimental` — CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.
