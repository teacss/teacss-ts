# `variable`

Defines or consumes CSS custom properties with TeaCSS variable syntax. TeaCSS exposes it through several token prefixes, including the $gap:, $brand:, and $x: forms.

Standard category: [bases](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `$gap:1rem`, `$brand:#0f766e`, `$x:$gap`, `m:$gap`, `p:$gap`, `w:$gap` | exact bare vocabulary (`$gap:1rem`, `$brand:#0f766e`, `$x:$gap`, `m:$gap`, `p:$gap`, `w:$gap`) | exact bare tokens | `$gap:1rem`, `$x:$gap`, `$brand:#0f766e` |
