# Shortcuts Package Migration

The Stylesim packages now live in the TeaCSS workspace under
`packages-integrations/`:

| Previous package | Current package | Availability |
| --- | --- | --- |
| `@teasim/styles` | `@teacss/shortcuts` | Public CSS shortcut catalogue |
| `@teasim/stories` | `@teacss/storybooks` | Private workspace Storybook helpers |

Applications that consumed the published CSS catalogue should replace the
package name and update the relative CSS import:

```css
/* before */
@import "./node_modules/@teasim/styles/src/index.css";

/* after */
@import "./node_modules/@teacss/shortcuts/src/index.css";
```

Workspace consumers should import
`./packages-integrations/shortcuts/src/index.css`. The catalogue remains a set of
bare, semantic `@shortcut` declarations; this move does not change its shortcut
names or emitted CSS.

`@teacss/storybooks` is not a public runtime dependency. It exists only to share
Storybook presentation and interaction helpers within this repository; the
specimens themselves live under the root `stories/` groups.
