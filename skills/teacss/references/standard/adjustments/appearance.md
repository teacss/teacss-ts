# `appearance`

Chooses whether form controls use native browser appearance or are reset for custom styling.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `appearance:` | named forms `none`, `auto`, `base`, `base-select`, `textfield`, `menulist-button`, `button`, `searchfield`, `textarea`, `checkbox`, `radio`, `menulist`, `listbox`, `meter`, `progress-bar`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `appearance:none`, `appearance:[base-select]`, `appearance:$appearance` |

## Notes

- `appearance:base-select`: `experimental` — CSS Basic UI Level 4 base-select appearance has limited browser support.
