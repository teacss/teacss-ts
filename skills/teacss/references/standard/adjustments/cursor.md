# `cursor`

Chooses the mouse cursor shown when the pointer is over the element. TeaCSS exposes it through the cursor: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `cursor:` | documented names (36); `auto`, `default`, `none`, `context-menu`, `help`, `pointer`, `progress`, `wait`, `cell`, `crosshair`, `text`, `vertical-text` (36 other documented names); arbitrary CSS `[value]` (e.g. `[url(cursor.svg)_4_12,_pointer]`); variable `$name` (e.g. `$cursor`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `cursor:auto`, `cursor:[url(cursor.svg)_4_12,_pointer]`, `cursor:$cursor` |
