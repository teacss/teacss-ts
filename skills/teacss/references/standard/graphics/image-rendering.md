# `image-rendering`

Chooses the scaling algorithm for images, useful for crisp pixel art or smoother photos. TeaCSS exposes it through the image-rendering: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `image-rendering:` | named forms `auto`, `crisp-edges`, `pixelated`, `smooth`, `high-quality` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `image-rendering:auto`, `image-rendering:crisp-edges`, `image-rendering:pixelated` |
