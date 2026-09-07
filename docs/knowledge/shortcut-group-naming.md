# Shortcut group naming

Repeated instances of a component use an explicit `-group` container name.
Update class strings, application shortcuts, selector conditions and safelists:

| Previous | Current |
| --- | --- |
| `avatars` | `avatar-group` |
| `avatars--ring` | `avatar-group--ring` |
| `stats` | `stat-group` |
| `stats--vertical` | `stat-group--vertical` |
| `stats--horizontal` | `stat-group--horizontal` |

Old names are no longer registered; no compatibility aliases are provided.
Keep the base with its modifier, for example
`avatar-group avatar-group--ring` or `stat-group stat-group--vertical`.
Conditions such as `[.stats&]` become `[.stat-group&]`.

Individual parts (`avatar`, `avatar-image`, `avatar-fallback`, `stat` and
`stat-*`) are unchanged. Emitted declarations, overlap, rings, direction,
scrolling and interaction are unchanged. Package names are unchanged; Storybook
IDs remain `shortcuts-components--avatar` and `shortcuts-components--stat`.

`tabs` and `steps` name complete component families, not extra containers for
another component family. Content slots such as `hero-actions` do not define
repeated `hero-action` components. Those names stay unchanged. Existing
`field-group`, `toolbar-group` and `kbd-group` already follow this convention.

Historical review records retain the names present at their recorded revisions.
