# `size`

Sets equal inputs on logical inline-size and block-size, or on their minimum/maximum constraints. The computed lengths can differ for relative values because the axes have different reference sizes.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `size:` | intersection of `inline-size:` and `block-size:` values, including scale names, numbers, lengths, fractions, variables, arbitrary values, and globals | `size:4x`, `size:1c`, `size:$size`, `size:[calc(100%_-_2rem)]` |
| `min-size:` | intersection of `min-inline-size:` and `min-block-size:` values | `min-size:auto`, `min-size:4x` |
| `max-size:` | intersection of `max-inline-size:` and `max-block-size:` values | `max-size:none`, `max-size:9c` |

`size:screen` emits `inline-size:100vi;block-size:100vb`. Conditions and `!` apply to both declarations. Use `dimensions:` for fixed physical width and height.
