# `position-area`

Places an anchor-positioned element into a named region around its anchor.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `position-area:` | documented names (51); `span` name group (25; e.g. `span-top`, `span-bottom`, `span-left`); `self` name group (10; e.g. `self-start`, `self-end`, `self-x-start`); `center`, `top`, `bottom`, `left`, `right`, `start`, `end`, `x-start`, `x-end`, `y-start`, `y-end`, `block-start`, `block-end`, `inline-start`, `inline-end`, `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `position-area:center`, `position-area:[top_left]`, `position-area:$area` |
