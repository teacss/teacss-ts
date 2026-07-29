# `image-resolution`

Overrides the preferred pixel density used to size raster images. TeaCSS exposes it through the image-resolution: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `image-resolution:` | named forms `from-image`; resolutions such as `1dppx`, `2dppx`, `96dpi` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `image-resolution:from-image`, `image-resolution:1dppx`, `image-resolution:2dppx` |
