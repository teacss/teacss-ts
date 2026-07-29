# `voice-stress`

Controls voice stress, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-stress: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-stress:` | named forms `normal`, `strong`, `moderate`, `none`, `reduced` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-stress:normal`, `voice-stress:strong`, `voice-stress:moderate` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
