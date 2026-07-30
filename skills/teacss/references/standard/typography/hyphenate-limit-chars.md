# `hyphenate-limit-chars`

Sets how many characters must remain around hyphenation points before a word may be split.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `hyphenate-limit-chars:` | named forms `auto`; numbers such as `0`, `2`, `6`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `hyphenate-limit-chars:auto`, `hyphenate-limit-chars:[auto_3_4]`, `hyphenate-limit-chars:$chars` |
