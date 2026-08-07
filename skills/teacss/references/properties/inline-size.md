# `inline-size`

Sets the element's logical inline dimension, which follows the writing mode.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `inline-size:`, `min-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `inline-size:auto`, `inline-size:1/2`, `inline-size:[calc(100%_-_2rem)]` |
| `max-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `max-inline-size:100%`, `max-inline-size:1/2`, `max-inline-size:[calc(100%_-_2rem)]` |
