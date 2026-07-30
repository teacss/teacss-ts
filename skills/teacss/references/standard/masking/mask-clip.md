# `mask-clip`

Controls mask clip, one part of how a mask hides or reveals painted pixels.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `mask-clip:` | named forms `border-box`, `padding-box`, `content-box`, `fill-box`, `stroke-box`, `view-box`, `no-clip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `mask-clip:border-box`, `mask-clip:[content-box]`, `mask-clip:$clip` |
