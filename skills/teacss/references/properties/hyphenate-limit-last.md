# `hyphenate-limit-last`

Controls whether hyphenation is allowed on the last line of a column, page, or spread.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `hyphenate-limit-last:` | named forms `none`, `always`, `column`, `page`, `spread`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `hyphenate-limit-last:none`, `hyphenate-limit-last:[spread]`, `hyphenate-limit-last:$last` |
