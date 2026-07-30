# `pointer-events`

Controls pointer events, changing how users can interact with the element.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `pointer-events:` | named forms `auto`, `none`, `visiblePainted`, `visibleFill`, `visibleStroke`, `visible`, `painted`, `fill`, `stroke`, `all`, `bounding-box`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `pointer-events:auto`, `pointer-events:[visiblePainted]`, `pointer-events:$pointerEvents` |
