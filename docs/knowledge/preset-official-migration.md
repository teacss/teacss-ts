# Official Preset Migration

The structural catalogue is now an official TeaCSS preset under
`packages-presets/preset-official`:

| Previous package | Current package | Contract |
| --- | --- | --- |
| `@teacss/preset-shortcuts` | `@teacss/preset-official` | Renamed public preset package |
| `teacss/preset-shortcuts` | `teacss/preset-official` | Renamed facade subpath |
| `@teacss/shortcuts` | `@teacss/preset-official` | Public TypeScript preset |
| `@teacss/storybooks` | `@teacss/storybooks` | Private workspace Storybook helpers, unchanged |

Applications rename the preset selector in their CSS entry:

```css
/* before */
@preset "standard";
@preset "shortcuts";

/* after */
@preset "standard";
@preset "official";
```

The `official` preset does not enable Standard implicitly; applications declare
both so their vocabulary stays explicit. Shortcut names and emitted declarations
are unchanged, and unused shortcuts still emit no CSS.

Programmatic consumers replace the old package, subpath and factory together:

```ts
// before
import { presetShortcuts } from "@teacss/preset-shortcuts";

// after
import { presetOfficial } from "@teacss/preset-official";
// or: import { presetOfficial } from "teacss/preset-official";
```

Rename existing `presetShortcuts()` calls to `presetOfficial()`. The old
package, facade subpath, factory and `@preset "shortcuts"` name are not retained
as aliases. Component class names and emitted declarations are unchanged.

The focused TypeScript files under the package are the internal authoring
format. Each group exports `CustomShortcut[]` entries and the preset combines
them directly; the package root exports that type and the combined `shortcuts`
array. There is no generated shortcut map or CSS consumer entry.

`@teacss/storybooks` is not a public runtime dependency. It exists only to share
Storybook presentation and interaction helpers within this repository; the
specimens themselves live under the root `stories/` groups.
