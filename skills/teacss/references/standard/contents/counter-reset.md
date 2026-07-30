# `counter-reset`

Creates or resets a named CSS counter at the element.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `counter-reset:` | named forms `none`, `section`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `counter-reset:none`, `counter-reset:[section_4]`, `counter-reset:$counterReset` |
