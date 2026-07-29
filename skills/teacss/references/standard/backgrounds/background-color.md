# `background-color`

Sets the color painted behind an element's content and padding. TeaCSS exposes it through the bg-color: token prefix.

Standard category: [backgrounds](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; CSS functions such as `rgb(0,0,0)`; slash forms such as `current/50`; arbitrary CSS `[value]` (e.g. `[#abc]`, `[lab(50%_40_59.5)]`, `[#abc]/30`); variable `$name` with fallback (e.g. `$color`, `$color\|white`, `$color\|rgb(0,0,0)`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bg-color:gray-100`, `bg-color:red-500/50`, `bg-color:[#abc]` |

## Usage notes

Palette values use the shared semantic steps. `current` maps to `currentColor`; an opacity suffix changes only this color value.
