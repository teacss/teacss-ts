# `inline-size`

Sets the element's logical inline dimension, which follows the writing mode.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `inline-size:`, `min-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `inline-size:auto`, `inline-size:1/2`, `inline-size:[calc(100%_-_2rem)]` |
| `max-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `max-inline-size:full`, `max-inline-size:1/2`, `max-inline-size:[calc(100%_-_2rem)]` |
