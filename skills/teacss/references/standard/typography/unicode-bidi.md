# `unicode-bidi`

Controls bidirectional text embedding, isolation, overrides, and plaintext handling. TeaCSS exposes it through the unicode-bidi: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `unicode-bidi:` | named forms `normal`, `embed`, `isolate`, `bidi-override`, `isolate-override`, `plaintext`; arbitrary CSS `[value]` (e.g. `[isolate]`); variable `$name` (e.g. `$bidi`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `unicode-bidi:normal`, `unicode-bidi:[isolate]`, `unicode-bidi:$bidi` |
