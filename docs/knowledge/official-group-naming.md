# Official collection naming

Component collections now use explicit singular `-group` names. This
supersedes the earlier decisions to retain plural collection names.

| Previous class | Replacement |
| --- | --- |
| `avatars` | `avatar-group` |
| `avatars--ring` | `avatar-group--ring` |
| `stats` | `stat-group` |
| `stats--vertical` / `stats--horizontal` | `stat-group--vertical` / `stat-group--horizontal` |
| `kbds` | `kbd-group` |
| `tabs` | `tab-group` |
| `steps` / `steps--vertical` | `step-group` / `step-group--vertical` |

Replace these tokens in markup, application shortcuts, selector conditions
and safelists. No legacy aliases are registered. Individual items, parts,
layout declarations and interaction ownership are unchanged. The package
package name and Storybook group were later renamed from `shortcuts` to
`official`; the component-class mapping in this guide remains unchanged.

```html
<span class="kbd-group">
  <kbd class="kbd">⌘</kbd>
  <kbd class="kbd">K</kbd>
</span>
```

Names such as `hero-actions`, `stat-actions`, `mockup-code-actions`,
`collapse-folds`, `overlay-bounds` and `table--pin-rows` describe parts or
behavior, not pluralized item classes, and remain unchanged. Existing
`field-group`, `toolbar-group` and `tab-list` also remain unchanged.
Historical review records retain names from their recorded revisions.
