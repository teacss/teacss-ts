# `timeline-scope`

Extends named scroll or view timeline lookup across an element's subtree.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `timeline-scope:` | named forms `none`, `--reveal`, `--page`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `timeline-scope:none`, `timeline-scope:[--reveal,--page]`, `timeline-scope:$scope` |
