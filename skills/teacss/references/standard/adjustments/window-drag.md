# `window-drag`

Controls whether a region can drag the application window in supporting window environments.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `window-drag:` | named forms `none`, `move`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `window-drag:none`, `window-drag:[move]`, `window-drag:$windowDrag` |

## Notes

- Tier: `experimental`
- Browser gate: window-drag is experimental and is not broadly supported by browsers.
