# Official Preset Migration

The structural catalogue is now an official TeaCSS preset under
`packages-presets/preset-official`:

| Previous package | Current package |
| --- | --- |
| `@teacss/preset-shortcuts` | `@teacss/preset-official` |
| `teacss/preset-shortcuts` | `teacss/preset-official` |
| `@teacss/shortcuts` | `@teacss/preset-official` |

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
