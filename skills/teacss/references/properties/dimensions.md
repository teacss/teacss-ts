# `dimensions`

Sets equal inputs on physical width and height, or on their minimum/maximum constraints. The computed lengths can differ for relative values because the axes have different reference sizes.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `dimensions:` | intersection of `w:` and `h:` values, including scale names, numbers, lengths, fractions, variables, arbitrary values, and globals | `dimensions:4x`, `dimensions:1c`, `dimensions:$size`, `dimensions:[calc(100%_-_2rem)]` |
| `min-dimensions:` | intersection of `min-w:` and `min-h:` values | `min-dimensions:auto`, `min-dimensions:4x` |
| `max-dimensions:` | intersection of `max-w:` and `max-h:` values | `max-dimensions:none`, `max-dimensions:9c` |

`dimensions:screen` emits `width:100vw;height:100vh`. Conditions and `!` apply to both declarations. Use `size:` when the two axes should follow writing mode.
