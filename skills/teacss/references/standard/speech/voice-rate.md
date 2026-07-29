# `voice-rate`

Controls voice rate, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-rate: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-rate:` | named forms `normal`, `x-slow`, `slow`, `medium`, `fast`, `x-fast`; numbers such as `80`, `120`; arbitrary CSS `[value]` (e.g. `[fast_120%]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-rate:normal`, `voice-rate:[fast_120%]`, `voice-rate:x-slow` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
