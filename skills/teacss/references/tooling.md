# Tooling

## VS Code

The TeaCSS extension bundles the language server. Completion, hover CSS,
colors, diagnostics, references, and semantic highlighting follow the active
CSS entry, presets, sources, and theme.

Use root `index.css`, `src/index.css`, or declare a custom entry:

```json
{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}
```

Remember that `@source` is relative to that file. A root entry can use:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Useful settings:

```json
{
  "teacss.syntaxHighlight": true,
  "teacss.strictAnnotationMatch": false,
  "teacss.colorPreview": false,
  "teacss.remToPxPreview": true,
  "teacss.remToPxRatio": 16,
  "teacss.autocomplete.matchType": "prefix",
  "teacss.autocomplete.strict": false,
  "teacss.autocomplete.maxItems": 1000,
  "teacss.root": null
}
```

`teacss.root` accepts `null`, one directory, or an array of directories for
monorepos where automatic project discovery is ambiguous. Prefix completion is
the predictable default; fuzzy matching is optional.

Use **TeaCSS: Reload** after changing or moving the CSS entry. Use
**TeaCSS: Restart Language Server** when the server process failed to start or
retained stale state.

If completion is empty, confirm:

1. The CSS entry is discoverable and contains `@teacss;`.
2. It selects the needed preset.
3. Its `@source` glob includes the edited file relative to the entry.
4. `teacss.root` identifies the right monorepo package.
5. The token uses TeaCSS syntax such as `p:4`, not `p-4`.

## Vite inspector

Install the development-only inspector:

```sh
bun add -d @teacss/inspector
```

```ts
import { pluginInspector } from "@teacss/inspector";
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss(), pluginInspector()],
};
```

Open `/__teacss/` on the running Vite development server. The inspector
reflects modules loaded by that server and is not a production dependency.
`pluginInspector()` is a Vite-only development plugin; there is no Rsbuild,
Astro, Bun, or PostCSS inspector adapter.

Advanced tooling authors may use `@teacss/language-service`,
`@teacss/language-server`, and `@teacss/autocomplete`. Application code should
use the extension instead of adding these packages as runtime dependencies.
