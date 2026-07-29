# `appearance`

Chooses whether form controls use native browser appearance or are reset for custom styling. TeaCSS exposes it through the appearance: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `appearance:` | named forms `none`, `auto`, `base`, `base-select`, `textfield`, `menulist-button`, `button`, `searchfield`, `textarea`, `checkbox`, `radio`, `menulist`, `listbox`, `meter`, `progress-bar`; arbitrary CSS `[value]` (e.g. `[base-select]`); variable `$name` (e.g. `$appearance`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `appearance:none`, `appearance:[base-select]`, `appearance:$appearance` |

## Notes

- `appearance:base-select`: `experimental` — CSS Basic UI Level 4 base-select appearance has limited browser support.
