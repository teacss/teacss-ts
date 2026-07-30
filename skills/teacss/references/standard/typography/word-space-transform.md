# `word-space-transform`

Controls whether word-separating spaces transform into spaces, ideographic spaces, or phrase-aware spacing.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `word-space-transform:` | named forms `none`, `space`, `ideographic-space`, `auto-phrase`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `word-space-transform:none`, `word-space-transform:[ideographic-space_auto-phrase]`, `word-space-transform:$wordSpaceTransform` |
