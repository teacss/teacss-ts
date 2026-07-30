# `mask-composite`

Controls mask composite, one part of how a mask hides or reveals painted pixels.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `mask-composite:` | named forms `add`, `subtract`, `intersect`, `exclude`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `mask-composite:add`, `mask-composite:[add,_exclude]`, `mask-composite:$composite` |
