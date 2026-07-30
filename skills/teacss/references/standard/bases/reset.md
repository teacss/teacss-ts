# `reset`

Applies an explicit current-element profile that removes selected browser default styles.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `reset:` | named forms `h1`, `h2`, `h3`, `h4`, `h5`, `h6`, `a`, `button`, `select`, `textarea`, `input-text`, `li`, `ol`, `ul`, `menu` | `reset:h1`, `reset:h2`, `reset:h3` |

## Usage notes

`reset:h1`…`reset:h6` unset heading fonts; `reset:a` normalizes link color and decoration; control profiles normalize native appearance, display, background, and typography; `reset:li` changes display and alignment; `reset:ol`, `reset:ul`, and `reset:menu` remove list markers. These are element-specific deltas layered on the foundational Standard preflight. With preflight disabled, only the profile delta emits—not a complete browser reset.

## Notes

- Rule kind: `composite`
