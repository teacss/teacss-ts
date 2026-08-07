# `block-size`

Sets the element's logical block dimension, which follows the writing mode.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `block-size:`, `min-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `block-size:auto`, `block-size:1/2`, `block-size:[calc(100%_-_2rem)]` |
| `max-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `max-block-size:100%`, `max-block-size:1/2`, `max-block-size:[calc(100%_-_2rem)]` |
