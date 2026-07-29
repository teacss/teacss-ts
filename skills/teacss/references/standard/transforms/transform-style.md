# `transform-style`

Sets the visual style used by transform. TeaCSS exposes it through the transform-style: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transform-style:` | named forms `flat`, `preserve-3d`; arbitrary CSS `[value]` (e.g. `[preserve-3d]`); variable `$name` (e.g. `$transformStyle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transform-style:flat`, `transform-style:[preserve-3d]`, `transform-style:$transformStyle` |
