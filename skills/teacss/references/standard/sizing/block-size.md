# `block-size`

Sets the element's logical block dimension, which follows the writing mode.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `block-size:`, `min-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `block-size:auto`, `block-size:1/2`, `block-size:[calc(100%_-_2rem)]` |
| `max-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `max-block-size:full`, `max-block-size:1/2`, `max-block-size:[calc(100%_-_2rem)]` |
