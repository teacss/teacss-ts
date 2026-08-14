# `transition`

Controls transition, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition:` | native `none`; complete arbitrary shorthand `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition:none`, `transition:[opacity_200ms_ease]`, `transition:$transition` |

`transition:` always owns the complete native shorthand. The former named
presets are bare shortcuts so their three-declaration expansion cannot be
confused with the shorthand:

| Shortcut | Transition property |
| --- | --- |
| `transition-none` | `none` |
| `transition-all` | `all` |
| `transition-colors` | `color, background-color, border-color, outline-color, text-decoration-color, fill, stroke` |
| `transition-opacity` | `opacity` |
| `transition-shadow` | `box-shadow` |
| `transition-transform` | `transform, translate, scale, rotate` |

Each shortcut also sets `transition-duration:150ms` and
`transition-timing-function:ease`. Use the explicit longhands when either
default is unsuitable. The shortcuts do not set `transition-delay` or
`transition-behavior`; `transition:none` is the native shorthand and resets
all of its longhands.
