# `font-palette`

Selects which palette a color font should use, including named palettes and palette mixes. TeaCSS exposes it through the font-palette: token prefix.

Standard category: [fonts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `font-palette:` | named forms `normal`, `light`, `dark`; arbitrary CSS `[value]` (e.g. `[--brand]`, `[palette-mix(in_oklab,normal_40%,dark)]`); variable `$name` (e.g. `$palette`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `font-palette:normal`, `font-palette:[--brand]`, `font-palette:$palette` |
