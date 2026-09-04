# Preset Shortcuts Migration

The structural catalogue is now an official TeaCSS preset under
`packages-presets/preset-shortcuts`:

| Previous package | Current package | Contract |
| --- | --- | --- |
| `@teacss/shortcuts` | `@teacss/preset-shortcuts` | Public TypeScript preset |
| `@teacss/storybooks` | `@teacss/storybooks` | Private workspace Storybook helpers, unchanged |

Applications should replace the relative CSS import with an explicit preset:

```css
/* before */
@preset "standard";
@import "./node_modules/@teacss/shortcuts/src/index.css";

/* after */
@preset "standard";
@preset "shortcuts";
```

The `shortcuts` preset does not enable Standard implicitly; applications declare
both so their vocabulary stays explicit. Shortcut names and emitted declarations
are unchanged, and unused shortcuts still emit no CSS.

Programmatic consumers replace the old package with either public preset entry:

```ts
import { presetShortcuts } from "@teacss/preset-shortcuts";
// or: import { presetShortcuts } from "teacss/preset-shortcuts";
```

The focused TypeScript files under the package are the internal authoring
format. Each group exports `CustomShortcut[]` entries and the preset combines
them directly; the package root exports that type and the combined `shortcuts`
array. There is no generated shortcut map or CSS consumer entry.

`@teacss/storybooks` is not a public runtime dependency. It exists only to share
Storybook presentation and interaction helpers within this repository; the
specimens themselves live under the root `stories/` groups.
