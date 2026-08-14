# `screen-reader`

Provides utilities for visually hiding content while keeping it available to assistive technology, or restoring it visually.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `sr-only`, `sr-visible` | no values | `sr-only`, `sr-visible`, `sr-visible@focus` |

These are preset-owned bare shortcuts, so they do not use a property/value
colon. `sr-only` visually hides an element while preserving it for assistive
technology; `sr-visible` restores the corresponding visual properties.
