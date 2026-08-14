# `columns`

Defines the preferred column count or column width for multi-column text layout.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `columns:` | container scale `1c…9c`; named forms `auto`; positive integers such as `1`, `2`, `3`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `columns:auto`, `columns:2`, `columns:[12rem_3]`, `columns:[12rem_/_20rem]` |

## Notes

- A bare positive integer always means `column-count`, even if a custom
  container theme declares the same key.
- The arbitrary form supports the CSS Multicol Level 2 slash-height grammar,
  such as `columns:[12rem_3_/_20rem]`.
- `columns:` also resets `column-wrap` to its initial value.
- Tier: `experimental` when the slash-height form is used.
- Browser gate: CSS Multi-column Layout Level 2 height and wrapping behavior
  has limited browser support.
