# `cue-before`

Controls cue before, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the cue-before: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `cue-before:` | named forms `none`; CSS functions such as `url(#chime)`; arbitrary CSS `[value]` (e.g. `[url(#chime)_-3dB]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `cue-before:none`, `cue-before:[url(#chime)_-3dB]`, `cue-before:url(#chime)` |
