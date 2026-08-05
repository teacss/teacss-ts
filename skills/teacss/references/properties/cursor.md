# `cursor`

Chooses the mouse cursor shown when the pointer is over the element.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `cursor:` | named forms `auto`, `default`, `none`, `context-menu`, `help`, `pointer`, `progress`, `wait`, `cell`, `crosshair`, `text`, `vertical-text`, `alias`, `copy`, `move`, `no-drop`, `not-allowed`, `grab`, `grabbing`, `all-scroll`, `col-resize`, `row-resize`, `n-resize`, `e-resize`, `s-resize`, `w-resize`, `ne-resize`, `nw-resize`, `se-resize`, `sw-resize`, `ew-resize`, `ns-resize`, `nesw-resize`, `nwse-resize`, `zoom-in`, `zoom-out`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `cursor:pointer`, `cursor:not-allowed`, `cursor:[url(cursor.svg)_4_12,_pointer]` |

## Notes

- Arbitrary image cursors accept `url(…)` and `image-set(…)` images, each with an optional `x y` hotspot, followed by a required keyword fallback: `cursor:[image-set(url(hand.cur)_1x),_pointer]`.
