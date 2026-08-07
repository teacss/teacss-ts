# `hyphenate-limit-zone`

Sets the end-of-line zone where the browser may prefer hyphenation over extra spacing.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `hyphenate-limit-zone:` | numbers such as `0`, `2`; percentages such as `25%`; lengths such as `10px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `hyphenate-limit-zone:0`, `hyphenate-limit-zone:[4em]`, `hyphenate-limit-zone:$zone` |
