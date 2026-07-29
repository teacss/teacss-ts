# `window-drag`

Controls whether a region can drag the application window in supporting window environments. TeaCSS exposes it through the window-drag: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `window-drag:` | named forms `none`, `move`; arbitrary CSS `[value]` (e.g. `[move]`); variable `$name` (e.g. `$windowDrag`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `window-drag:none`, `window-drag:[move]`, `window-drag:$windowDrag` |

## Notes

- Tier: `experimental`
- Browser gate: window-drag is experimental and is not broadly supported by browsers.
