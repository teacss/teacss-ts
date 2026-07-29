# `object-fit`

Controls how replaced content, such as an image or video, fits inside its content box. TeaCSS exposes it through the object-fit: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `object-fit:` | named forms `contain`, `cover`, `fill`, `none`, `scale-down`; arbitrary CSS `[value]` (e.g. `[cover_scale-down]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `object-fit:contain`, `object-fit:[cover_scale-down]`, `object-fit:cover` |
