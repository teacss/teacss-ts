# `backface-visibility`

Controls backface visibility, one part of how CSS transforms alter the element's rendered geometry.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `backface-vis:` | named forms `visible`, `hidden`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `backface-vis:visible`, `backface-vis:[visible]`, `backface-vis:$backfaceVisibility` |
