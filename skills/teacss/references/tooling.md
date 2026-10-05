# Tooling

## VS Code

Install **TeaCSS** (`yiqilaitech.teacss`) in VS Code 1.140+. It bundles its language server;
the application needs no editor runtime package. Editor features use the active
[CSS entry](setup.md#entry-discovery), presets, sources, and theme.

Common settings (shown at their defaults):

```json
{
  "teacss.unmatchedDiagnostics": true,
  "teacss.colorPreview": false,
  "teacss.remToPxPreview": true,
  "teacss.remToPxRatio": 16,
  "teacss.autocomplete.matchType": "prefix",
  "teacss.autocomplete.strict": false,
  "teacss.autocomplete.maxItems": 1000,
  "teacss.root": null
}
```

Set `teacss.root` to one directory or an array when monorepo discovery is
ambiguous. `null` uses automatic discovery. Completion defaults to prefix
matching; fuzzy matching is optional.

Editor diagnostics are on by default inside recognized `class` and `className`
attributes. They flag unmatched tokens and offer near-miss Quick Fixes, such as
`p-4` → `p:4` and `hover:p:4` → `p:4@hover`. The `unmatchedDiagnostics` setting
does not control [build diagnostics](#unmatched-token-diagnostics).

Utility features exclude the seven `data-css-<role>` attributes, `data-css-appearance`, `data-css-group`,
`data-css-peer`, and `lang` attribute values, even when they equal shortcuts.
`@lang-zh` still supports declaration completion; language lists have no completion.

| Command | Use |
| --- | --- |
| **TeaCSS: Show Project Status** (also the status-bar item) | Inspect the resolved entry, sources, presets, active-file coverage, token counts, and setup issues |
| **TeaCSS: Reload** | Refresh after changing or moving the CSS entry |
| **TeaCSS: Restart Language Server** | Recover a failed or stale server |
| **Find All References** | Find equivalent matched utilities across the entry's `@source` graph |
| **TeaCSS: Normalize Classes** | Order confirmed utilities by CSS output order in `class` / `className`; unrelated classes keep their slots |

## Missing CSS or completion

Check in order:

1. The intended [entry is discovered](setup.md#entry-discovery), contains
   `@teacss;`, and selects the preset that owns the utility.
2. Its entry-relative `@source` glob includes the edited file and extension.
3. The class is a complete static token with a supported
   [prefix and value](properties/index.md), such as `p:4`.
4. For editor issues, `teacss.root` identifies the right package.
5. For page issues, the application [loads the generated CSS](integrations.md).

For `icon:*`, verify the [collection is available](presets.md#icons).
For `:css:`, check the [supported integrations](syntax.md#compile-class-transformer).

## Unmatched-token diagnostics

Build diagnostics are off by default. Set config `unmatched` or CLI
`--unmatched` to `warn`, `error`, or `off`; the CLI flag takes precedence.

| Mode | Effect |
| --- | --- |
| `off` | No unmatched reports or diagnostic work |
| `warn` | Report each candidate once, with near-miss suggestions |
| `error` | Report all candidates, then fail the build |

For Vite, put diagnostic defaults in the second argument to keep CSS-entry
discovery:

```ts
import { pluginTeacss } from "@teacss/vite";

export default {
  plugins: [pluginTeacss(undefined, { unmatched: "error" })],
};
```

The first argument may instead be a CSS-entry path. Passing a config object as
the first argument replaces entry discovery.

Only known or near-known prefixes qualify. A near-known prefix has at least six
characters and differs by one edit, or shares a whole hyphen segment with a
known prefix. Thus `justify-contnt:center` and `bg-colour:primary-200` are reported;
`flexx:1`, import specifiers, URLs, and unrelated `word:word` text are not.

With diagnostics enabled, `generate()` exposes `result.diagnostics.unmatched`;
suggestions compute lazily on first read.

## Vite inspector

Install `@teacss/inspector` as a development dependency with the project's
package manager.

```ts
import { pluginInspector } from "@teacss/inspector";
import { pluginTeacss } from "@teacss/vite";

export default {
  plugins: [pluginTeacss(), pluginInspector()],
};
```

Open `/__teacss/` on the Vite development server to inspect its loaded modules.
`pluginInspector()` supports Vite development only.

Advanced tooling authors may use `@teacss/language-service`,
`@teacss/language-server`, and `@teacss/autocomplete`. Application code should
use the extension instead of adding these packages as runtime dependencies.

Role attributes complete only their configured palettes. In CSS role directives,
completion suggests complete physical palettes; invalid lists, unavailable
sources and retired whole-theme syntax produce errors. Unsaved `@custom` color
definitions participate in validation.
