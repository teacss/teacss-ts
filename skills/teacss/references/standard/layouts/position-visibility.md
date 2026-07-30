# `position-visibility`

Controls when an anchor-positioned element is hidden because its anchor is invalid, invisible, or overflowing.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `position-vis:` | named forms `always`, `anchor-valid`, `anchor-visible`, `no-overflow`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `position-vis:always`, `position-vis:[anchor-valid_no-overflow]`, `position-vis:$visibility` |
