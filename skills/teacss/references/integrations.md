# Integrations

Use this reference when choosing public imports, build integrations, CLI usage,
runtime class merging, or editor support.

## Public Package Imports

Most apps should install the all-in-one package:

```sh
bun add teacss
```

Use subpath imports:

```ts
import { cn } from "teacss";
```

Import the plugin from the integration your project uses:

```ts
import { pluginTeacss } from "teacss/vite";
```

```ts
import { pluginTeacss } from "teacss/astro";
```

```ts
import { pluginTeacss } from "teacss/rsbuild";
```

```ts
import { pluginTeacss } from "teacss/postcss";
```

Use scoped packages such as `@teacss/core` only for advanced tooling or
when a guide explicitly requires them.

### Integration-author APIs

Custom CSS adapters can reuse directive semantics without importing package
source files:

```ts
import {
  resolveApplyTokens,
  resolveCssFunction,
  resolveScreenQuery,
} from "@teacss/directives/core";
```

Node-based build integrations can reuse source reading and aggregation:

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

These subpaths are for integration authors. Applications should continue to
use the matching `teacss/*` integration entry.

## Vite

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` once:

```ts
import "virtual:teacss.css";
```

The plugin scans Vite modules, transforms TeaCSS CSS directives, and serves the
generated virtual stylesheet. Production generation waits for all transformed
modules, follows the configured Vite CSS transform/minifier, and hashes the
final CSS contents. JavaScript chunks also include that digest so rewritten CSS
references invalidate their hashes. Fixed asset names remain fixed.

## Astro

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Astro registers the Vite plugin and injects the generated stylesheet. Use
`injectEntry: false` only when importing `virtual:teacss.css` manually.
A string `injectEntry` fully replaces the default virtual stylesheet import, so
include `import "virtual:teacss.css";` in that replacement when it is still
needed. Prefer `injectExtra` to add modules while keeping the default. All
string values are complete module statements such as
`import "./src/styles.css";`, not bare paths.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

The Rsbuild integration generates utilities, inlines directives, and can
optimize output with lightningcss. Positive `@source` globs register stable
context dependencies, so creating a new matching file triggers a rebuild.
With directive transforms enabled, a custom non-`.css` entry `test` is combined
with the default CSS matcher rather than replaced by it.

## Bun Build

```ts
import { pluginTeacss } from "teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` from the app entry. Bun build does not run source
transformers such as `:css:` compile-class.

For a programmatic watch build that also observes the TeaCSS config and
filesystem-content graph, use the disposable helper:

```ts
import { watchTeacssBuild } from "teacss/bun";

const session = await watchTeacssBuild(
  {
    entrypoints: ["./src/index.ts"],
    outdir: "./dist",
  },
  { configOrPath: "./index.css" },
);

await session.dispose();
```

Known watch roots are active before a build starts. Inputs discovered outside
those roots trigger a stabilizing rebuild, and concurrent `dispose()` calls wait
on the same in-flight build/callback drain. Unrelated writes inside a broad
watch root do not force stabilization.

## PostCSS

```js
import { pluginTeacss } from "teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

The PostCSS plugin injects generated utilities into the current stylesheet and
transforms `@apply`, `@screen`, `theme(...)`, and `icon(...)`. Use `@teacss;`
to choose the injection point. Positive `@source` globs also produce stable
directory dependencies for runners that support PostCSS dependency messages;
relative globs resolve from the CSS entry directory. Across multiple `@teacss`
insertion points, each generated layer is emitted at most once.

## CLI

```sh
bun add -d @teacss/cli
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

The CLI resolves the same CSS entry as integrations. It generates CSS and
watches files. A programmatic `build({ watch: true })` call returns an
independently disposable session; disposing one call does not stop another.
Disposal cancels queued builds and waits for active watch work before it
resolves. Recoverable background errors are logged without changing the
embedding process's exit code.
Class sorting is intentionally editor-owned, not a CLI feature.

## Local Preset Transform Cache

Config loading reuses content-addressed transforms for unchanged local preset
modules across CLI and build processes. Cache data lives only in the current
project's nearest `node_modules/.cache/teacss/preset-transform` directory.
Modules are still evaluated on every load, so module side effects and edited
CommonJS or JSON dependencies are not hidden by the cache. Set
`TEACSS_PRESET_TRANSFORM_CACHE=false` when debugging transform behavior or when
benchmarking the fully uncached path. No cache API is part of TeaCSS's public
package exports.

## Icons

Use `@teacss/preset-icons` for pure CSS Iconify utilities:

```css
@preset "standard";
@preset "icons";
@teacss;
```

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

Install the Iconify JSON package for the collections you use, for example
`@iconify-json/carbon`. The `icons` short name works with either the all-in-one
`teacss` package or a direct `@teacss/preset-icons` installation. The explicit
`@preset "@teacss/preset-icons";` form remains supported.

The canonical grammar is `icon:<collection>-<icon-name>`. The value always
includes its collection; overlapping collection names use the longest known
collection prefix. Use `?mask`, `?bg`, or `?auto` only when overriding the
preset's icon mode. CSS helpers receive the raw qualified value:

```css
.logo {
  background-image: icon("carbon-sun");
}
```

Do not generate `i-carbon-sun`, `i-carbon:sun`, custom-prefix, or
`icon:carbon:sun`; these spellings are unsupported.

## Inspector

Use `@teacss/inspector` while developing Vite projects:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";
import { pluginInspector } from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), pluginInspector()],
});
```

Start Vite and open `/__teacss/`. The inspector reflects modules loaded by the
current dev server and is not a production dependency.

## Runtime `cn`

```ts
import { cn } from "teacss";

cn("p:4 d:flex", props.className);
```

`cn` is a class merger. It preserves input order while dropping earlier tokens
that conflict by semantic footprints. It is not a sorter. The all-in-one
`teacss` entry understands the standard vocabulary and the canonical
`icon:<collection>-<icon-name>` grammar.

Merge is shape-driven. Parsed token footprints, ordered conditions, and
importance decide the winner; the merger does not ask whether a value can
generate CSS. A later unsupported or empty value can replace an earlier class
and then emit no CSS:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
```

When importance differs, the important token removes the other token only when
its footprint fully covers it. Keep partial shorthand/longhand overlaps such as
`cn("p:4", "p-x:8!")`, which returns both tokens so block padding is not lost.

`reset:*` applies a named profile to the current element. Supported profiles
cover headings (`reset:h1` through `reset:h6`), links and controls
(`reset:a|button|select|input-text|textarea`), and lists
(`reset:li|ol|ul|menu`). Use `reset:input-text` only for text-like inputs;
generic `reset:input` is unsupported. Document-root and shadow-host defaults
come from the standard preset's automatic preflight.
Reset profiles replace one another but stay independent from ordinary property
utilities:

```ts
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

Advanced users who need the standard preset merger directly can import it from
`@teacss/preset-standard/merge`; that zero-config subpath is standard-only.
Preset-specific merger metadata can be composed directly without exposing the
standard conflict table:

```sh
bun add @teacss/classes @teacss/preset-standard @teacss/preset-icons
```

```ts
import { createMerger } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

const cn = createMerger({ plugins: [pluginStandard, pluginIcon] });
```

The standard `/merge` entry also retains
`createStandardMerger({ plugins: [pluginIcon] })` as a compatibility
factory. The icon `/merge` entry exports its own lazy icon-only `cn`. The icon
plugin checks lexical grammar only; it cannot know which collections or icon
data are installed. Canonical names merge even when the resource is missing,
while non-canonical icon declarations and the bare `icon` keyword remain
opaque.

For a generic merger with custom conflict metadata or plugins, install and
import the dedicated package:

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";

const cn = createMerger({ conflicts, plugins });
```

## Runtime Recipes

Use the normal `teacss#defineRecipe` entry for application components. It is
bound once to the same official `cn` described above:

```ts
import { defineRecipe, type ClassProp, type VariantProps } from "teacss";

const button = defineRecipe({
  parts: {
    root: "d:inline-flex align-items:center p:2 p:4@md",
    icon: "inline-size:4x",
    label: "",
  },
  variants: {
    size: {
      small: {
        root: "p:2",
        icon: "inline-size:3x",
      },
      large: {
        root: "p:4",
        icon: "inline-size:5x",
      },
    },
    disabled: {
      true: {
        root: "opacity:50 pointer-events:none",
      },
    },
  },
  defaultVariants: {
    size: "small",
    disabled: false,
  },
  compoundVariants: [
    {
      size: "large",
      disabled: true,
      className: {
        root: "font-weight:700",
        icon: "opacity:80",
      },
    },
  ],
});

const styles = button({
  size: "large",
});

styles.root({
  disabled: true,
  className: "p:6",
});
styles.icon();
styles.label();
```

Every definition explicitly declares `parts.root`; a root-only recipe declares
only that part. A recipe call accepts shared variant selections and returns one
lazy resolver per effective part. A part resolver accepts every selection plus
`ClassProp`. Its selections form a one-call local overlay, so the `disabled`
override above re-evaluates compounds for `root` without changing `icon`,
`label`, or a later root call. Its `className` appends only to that invocation.

The single `"true"` choice makes `disabled` boolean-capable. Boolean `true` is
branch-backed. Boolean `false` is a distinct branchless state: it contributes
no variant fragment but remains valid in defaults, recipe calls, part-local
calls, and compound conditions. The undeclared string `"false"` remains
invalid. `null` explicitly disables a selection.

Responsive and state behavior belongs in static TeaCSS values. Use suffix
conditions such as `p:4@md` or `bg-color:blue-600@hover`; do not create
breakpoint objects or property-side forms.

Component props combine the extracted recipe selections with the one supported
caller-class field:

```ts
type ButtonProps = VariantProps<typeof button> & ClassProp;

function buttonClassName({ className, ...variants }: ButtonProps) {
  const styles = button(variants);
  return styles.root({ className });
}
```

`VariantProps` excludes `class` and `className`. `ClassProp` exposes only
optional `className`. Recipe calls accept no caller class; `className` belongs
to the selected part resolver, and `class` is never an alias.

Extend one parent through the exact same definer. Every child still owns an
explicit root:

```ts
const primaryButton = defineRecipe({
  extend: button,
  parts: {
    root: "bg-color:blue-500 text-color:white",
  },
});
```

Keep every typed recipe definition finite and statically concrete. Do not pass
optional, union-valued, or open index-signature key sets for parts, variants, or
choices, and narrow a conditional parent before using `extend`; those shapes
could advertise APIs missing from the runtime branch and are rejected. Finite
required named interfaces are supported without a string index signature. Do
not use `__proto__` as a schema name.

For vocabulary-neutral, join-only output, use the standalone definer:

```ts
import { defineRecipe } from "@teacss/classes";

const card = defineRecipe({
  parts: {
    root: "p:2 p:4",
    header: "font-weight:700",
  },
});

card().root(); // "p:2 p:4"
```

Advanced library authors can bind one custom merger. Export that exact definer
when downstream consumers may extend the library's recipes:

```ts
import { createDefiner, createMerger } from "@teacss/classes";

const merge = createMerger({ conflicts, plugins });
export const defineLibraryRecipe = createDefiner({ merge });

export const libraryButton = defineLibraryRecipe({
  parts: {
    root: "p:2",
  },
});
```

`createDefiner` is not exported from `teacss`, and its required field is
`merge`, not `merger`. `@teacss/classes#RecipeDefiner` is its type-only named
return contract, which keeps declarations compact when a library exports its
custom definer. Definer identity is stricter than merger or declaration
compatibility.

Normal recipe libraries peer-depend on and externalize `teacss`. Standalone
recipe libraries peer-depend on and externalize `@teacss/classes`. Consumers
deduplicate the owning runtime so both packages call the same pre-bound
definer. Custom libraries also export the exact definer beside every parent
intended for extension.

Recreating a custom definer, loading a duplicate or different-version runtime,
or resolving a custom parent and definer from different loaded instances of the
provider package breaks extension identity even when TypeScript declarations
and merger behavior match. Deduplicating only `@teacss/classes` is insufficient
when the provider itself is duplicated. `VariantProps` extraction is
type-level and does not require runtime identity; only `extend` does.

Plugins may own static `conflicts`, return `MERGE_OPAQUE` from `group()`, drop
stable occurrence ids from `finalize()`, and override candidate pairs from
`resolve()`. Add `resolveFamily()` when a resolver owns a finite family; only
equal non-empty families reach that resolver, while a resolver without this
metadata remains global. Plugin names must be unique. Construction validates
and snapshots plugin order, own hook fields, and static metadata; inherited
prototype fields are ignored. Normal and tagged calls share one bounded input
LRU; use `cache: false` for hooks that close over mutable state.

Generic merger APIs are not exported from `@teacss/core`; the generator has no
`merge` method and its config does not accept `conflicts` or `mergePlugins`.

## Editor Tooling

- `@teacss/language-service` provides completion, hover, colors, diagnostics,
  semantic tokens, and references without owning a transport.
- `@teacss/language-server` adapts the service to LSP over stdio.
- `@teacss/vscode` bundles VS Code integration and syntax highlighting.
- `@teacss/autocomplete` powers completion suggestions for partial tokens.

Language tooling resolves behavior from the active CSS entry, so examples and
diagnostics should reflect the same `@preset`, `@source`, and `@custom` data as
the build. `teacss.colorPreview` enables color swatches in both source documents
and completion suggestions; an invalid candidate falls back without discarding
other completions. Leave it disabled to skip completion color resolution. The
nearest nested CSS entry owns a document, and entry-topology watchers detect
conventional or `package.json#teacss.entry` targets created after a parent
context loads. Workspace-folder additions and removals update active roots
without restarting the server, and config reloads republish diagnostics for
open CSS documents. The VS Code extension starts its language client after
finding an explicit `teacss.root`, a conventional TeaCSS entry, or a package entry.
Use `TeaCSS: Restart Language Server` to force a manual start.
