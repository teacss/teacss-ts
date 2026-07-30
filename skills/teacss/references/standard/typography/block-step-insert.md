# `block-step-insert`

Chooses where extra rhythm space is inserted around or inside a block.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `block-step-insert:` | named forms `margin-box`, `padding-box`, `content-box`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `block-step-insert:margin-box`, `block-step-insert:[padding-box]`, `block-step-insert:$insert` |
