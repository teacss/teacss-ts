# `voice-volume`

Controls voice volume, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-volume: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-volume:` | named forms `silent`, `x-soft`, `soft`, `medium`, `loud`, `x-loud`, `-6dB`, `+3dB`; arbitrary CSS `[value]` (e.g. `[soft_-3dB]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-volume:silent`, `voice-volume:[soft_-3dB]`, `voice-volume:-6dB` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
