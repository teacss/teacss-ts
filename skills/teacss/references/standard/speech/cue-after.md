# `cue-after`

Controls cue after, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the cue-after: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `cue-after:` | named forms `none`; CSS functions such as `url(#chime)`; arbitrary CSS `[value]` (e.g. `[url(#chime)_+3dB]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `cue-after:none`, `cue-after:[url(#chime)_+3dB]`, `cue-after:url(#chime)` |
