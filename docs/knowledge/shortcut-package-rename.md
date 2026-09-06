# Singular Shortcut Package

The structural preset uses the singular name `shortcut`, matching the user's
naming convention for one package. This is a naming migration, not a component
redesign.

| Previous entry | Replacement |
| --- | --- |
| `@teacss/preset-shortcuts` | `@teacss/preset-shortcut` |
| `teacss/preset-shortcuts` | `teacss/preset-shortcut` |
| `presetShortcuts()` | `presetShortcut()` |
| `@preset "shortcuts"` | `@preset "shortcut"` |
| `shortcuts/commons`, `shortcuts/components` | `shortcut/commons`, `shortcut/components` |

Update package dependencies, imports and CSS entries together. Keep Standard
explicit:

```css
@preset "standard";
@preset "shortcut";
```

```ts
import { presetShortcut, shortcuts, type CustomShortcut } from "@teacss/preset-shortcut";
// Factory-only facade: import { presetShortcut } from "teacss/preset-shortcut";
```

The catalogue array `shortcuts`, Core's `shortcuts` configuration field and
`shortcuts` CSS output layer keep their plural names: they describe collections.
Component class names, modifier syntax and generated CSS do not change.

The current workspace no longer exposes the plural package, factory or preset
alias. Previously published npm versions are untouched; this change does not
publish or unpublish packages. Git history preserves the previous source.
Storybook redirects old manager and iframe story URLs directly to their current
ids, including earlier breadcrumb, grouping and Articles migrations.
