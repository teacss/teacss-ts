# `mask-origin`

Controls mask origin, one part of how a mask hides or reveals painted pixels.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `mask-origin:` | named forms `border-box`, `padding-box`, `content-box`, `fill-box`, `stroke-box`, `view-box`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `mask-origin:border-box`, `mask-origin:[content-box]`, `mask-origin:$origin` |
