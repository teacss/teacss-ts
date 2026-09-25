# Tooling

## VS Code

Install the extension named **TeaCSS**, whose extension identifier is
`yiqilaitech.teacss`. It bundles the language server, so the application does
not need an editor-only runtime dependency. Completion, hover CSS, colors,
diagnostics, references, and semantic highlighting follow the active CSS
entry, presets, sources, and theme. Utility features exclude values of `data-css-theme`,
`data-css-mode`, `data-css-group`, `data-css-peer`, and `lang`, even if they equal shortcuts.
Class suffixes such as `@lang-zh-HK` still support declaration completion;
there is no language-list completion.

Use root `index.css`, `src/index.css`, or declare a custom entry:

```json
{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}
```

Remember that `@source` is relative to that file.

Useful settings:

```json
{
  "teacss.syntaxHighlight": true,
  "teacss.strictAnnotationMatch": false,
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

`teacss.root` accepts `null`, one directory, or an array of directories for
monorepos where automatic project discovery is ambiguous. Prefix completion is
the predictable default; fuzzy matching is optional.

Unmatched-token editor diagnostics are enabled by default only inside
recognized `class` and `className` attributes. They underline tokens that emit
no CSS and offer valid near-miss replacements as Quick Fixes, including common
syntax migrations such as `p-4` → `p:4` and `hover:p:4` → `p:4@hover`. Set
`teacss.unmatchedDiagnostics` to `false` to disable them. Build diagnostics
remain separately controlled by the `unmatched` config or CLI option below.

Use **TeaCSS: Reload** after changing or moving the CSS entry. Use
**TeaCSS: Restart Language Server** when the server process failed to start or
retained stale state.

Click the TeaCSS status-bar item or run **TeaCSS: Show Project Status** to
inspect the resolved entry, presets, source globs, active-file coverage,
matched and unmatched counts, rules, shortcuts, and setup issues.

Use **Find All References** on a matched utility to search equivalent tokens
through every file in the active entry's `@source` graph. Use **TeaCSS:
Normalize Classes** to order confirmed TeaCSS utilities by generated CSS order.
The normalizer only edits recognized `class` and `className` values and leaves
unrelated classes in their original slots.

If completion is empty, confirm:

1. The CSS entry is discoverable and contains `@teacss;`.
2. It selects the needed preset.
3. Its `@source` glob includes the edited file relative to the entry.
4. `teacss.root` identifies the right monorepo package.
5. The token uses TeaCSS syntax such as `p:4`, not `p-4`.

## Missing generated CSS

Check the full path from configuration to the page:

1. The integration discovers the intended CSS entry.
2. The entry contains a top-level empty `@teacss;`.
3. It selects the preset that owns the utility.
4. Its entry-relative `@source` glob includes the source file and extension.
5. The candidate is one complete static token rather than a runtime-built
   fragment.
6. The prefix and value appear in the bundled property reference.
7. The generated stylesheet is imported or linked by the application.

For `icon:*`, confirm the token names a bundled collection: the preset ships
`lucide`, `carbon`, `flagpack`, and `crypto`, so only those four prefixes
resolve without configuration. Any other collection needs its data passed to
`presetIcons({ collections })`.
For `:css:`, confirm the active integration is listed as supported in the
[compile-class matrix](syntax.md#compile-class-transformer).

## Unmatched-token diagnostics

Diagnostics are opt-in; by default unmatched tokens stay silent and generation
pays no diagnostic cost. Enable with `unmatched: "warn" | "error" | "off"` in
the config, or `--unmatched warn|error|off` on the CLI, where the flag overrides
a mode the config or a preset set. `off` is the default everywhere. `warn`
reports each token-shaped candidate once with near-miss suggestions
(`text-decoration-line:underline` → did you mean `decoration-line:underline`?);
`error` fails the build after listing every reported token, for CI.

Only candidates with a known or near-known prefix are reported — import
specifiers, URLs, and unrelated `word:word` text never are. "Near-known" is
deliberately narrow, because scanned source is mostly not TeaCSS: an undeclared
prefix qualifies only when it is at least six characters and one edit from a
real prefix, or shares a whole hyphen segment with one. So
`justify-contnt:center` and `bg-colour:red-500` are reported while a short typo
such as `flexx:1` is not — neither mode fails a build on those.

Programmatic consumers read
`result.diagnostics.unmatched` from `generate()` when the option is enabled;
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

Open `/__teacss/` on the running Vite development server. The inspector
reflects modules loaded by that server and is not a production dependency.
`pluginInspector()` is a Vite-only development plugin; there is no Rsbuild,
Astro, Bun, or PostCSS inspector adapter.

Advanced tooling authors may use `@teacss/language-service`,
`@teacss/language-server`, and `@teacss/autocomplete`. Application code should
use the extension instead of adding these packages as runtime dependencies.
