# TeaCSS v0 - Current State

Status: implemented, workspace version 0.3.0, pre-1.0.

Syntax, package boundaries, integrations, and vocabulary may change before the
first stable release. Implemented changes update this record.

TeaCSS is an **LLM-friendly atomic CSS toolkit** whose tokens resemble CSS
declarations and make generated output predictable.

This is the single current-state record for TeaCSS v0, not an API or utility
catalog. READMEs and manifests define APIs, code and tests define behavior,
generated references and Storybook define vocabulary, and Git preserves history.

## Design

> **TeaCSS is designed first for language-model predictability. Brevity is
> secondary.**

- Tokens make emitted CSS easy to infer through explicit CSS-like names.
- State, responsive behavior, relations, selectors, and at-rules share one
  suffix-only `@` condition axis.
- Core owns mechanisms; presets own vocabulary.

## Token Language

A token has this shape:

```txt
(property:value | keyword)[!](@cond)*
```

```txt
p:4
m:-2
bg-color:red-500@hover@md
{p:4;text-color:white}@hover
```

Current language rules:

- Use colon syntax such as `p:4`, never dash syntax such as `p-4`. Negative
  values stay on the value side: `m:-4`.
- `$name` references a CSS variable, `$name|fallback` adds a fallback,
  `$name:value` defines one, and a trailing `!` requests important output.
- Conditions always follow the utility: write `p:4@hover` and
  `content:empty@::before`, never `hover:p:4` or
  `before:content:empty`. Multiple conditions are ordered AND conditions;
  `@!disabled` negates one.
- Core handles structural conditions on the subject (`@.class`, `@#id`,
  `@::before`) and targets (`@>li`, `@_p`, `@+span`, `@~span`).
  Presets resolve named and arbitrary conditions. An unresolved condition leaves
  the token unmatched.
- `()` and `[]` are literal regions. At parenthesis depth zero inside `[]`,
  `_` means a space and `\_` means a literal underscore.
- `{decl;decl}@cond` expands locally into atomic tokens and emits no group CSS.
- Presets own concrete utility names, theme values, condition aliases, and
  property-specific value grammars. Standard preset values prefer explicit CSS
  spellings. Icons use `icon:<collection>-<icon-name>`, optionally followed by
  `?mask`, `?bg`, or `?auto`.

## Core Model

```txt
CSS entry -> resolved config -> transformers/extractors -> token set
token set -> parse -> condition resolution -> normalization
          -> rule matching -> generation -> tooling
```

- `@teacss/core` provides vocabulary-neutral parsing, extraction, shortcuts,
  static and dynamic rules, preflights, and layered generation.
- The experimental `@teacss/addon` package at `packages-engine/addon` keeps
  extraction, source indexing, and the napi-rs binding in one Rust crate. A thin
  JavaScript loader selects one of nine native optional packages: macOS
  arm64/x64, Windows `win32-arm64-msvc`/`win32-x64-msvc`, FreeBSD x64, or Linux
  arm64/x64 with glibc 2.17 or musl. Consumers do not compile Rust or download
  binaries during installation. The addon mirrors the default
  vocabulary-neutral source extraction and reports global additions and
  removals through per-source reference counts without rebuilding the complete
  index. The binding validates JavaScript inputs as well-formed UTF-16 before
  mutating the index. It is not selected automatically by Core or runtime
  integrations. Runtime class merging is outside the addon boundary: every
  `cn`, merger factory, preset `/merge` entry, and merge plugin executes as
  synchronous browser-safe TypeScript/JavaScript in every environment.
- Rules may be asynchronous. Matched-token iteration and the generated-utility
  list exposed to preflights remain in input order; CSS remains deterministic
  under layer, parent, rule, and configured sorting. `tokenConcurrency` changes
  scheduling, not results.
- Configuration candidates are prepared in isolation and committed only while
  current and valid; successful commits preserve the live generator identity.
- The default internal layer order is `imports`, `properties`, `preflights`,
  `shortcuts`, `primitives`, then `utilities`. Equal rule bodies may merge
  selectors, and internal layers can optionally emit as native CSS
  `@layer`s.
- Generation returns layered CSS and matched-token data. Unmatched or
  unsupported values emit no CSS.

## CSS Entry and Runtime

Applications configure TeaCSS in CSS, not in `teacss.config.*`:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

- Entry discovery first accepts an existing file named by `package.json`
  `teacss.entry`; otherwise `index.css` and `src/index.css` qualify only when
  they contain a top-level empty `@teacss` statement. No preset is implicit.
- `@preset` selects vocabulary; `@source` declares include or exclude source
  globs; `@custom` defines theme variables and mode overrides; `@teacss`
  marks generated-CSS insertion. There is no `@theme` at-rule.
- `@teacss/config` resolves the entry and bounded local-preset graph. Watch
  recovery keeps the last valid config while tracking missing candidates.
- `@teacss/runtime` owns module, token, transformer, and task state shared by
  integrations. It runs the `pre -> default -> post` transformer pipeline,
  stages reloads in isolation, and atomically publishes config, modules, and
  tokens. Pre-commit failures preserve the active snapshot while watched config
  sources follow the latest resolved attempt; post-commit lifecycle failures
  report diagnostics without rolling back.
- `@teacss/directives` implements shared CSS authoring behavior for `@apply`,
  `@screen`, `theme()`, and `icon()`; its `/core` subpath exposes
  adapter-neutral semantics.

## Official Presets

`@teacss/preset-standard` provides the official utilities, theme, conditions,
shortcuts, preflights, autocomplete data, and merge footprints across common
layout, typography, visual, animation, SVG, accessibility, and interaction use.

The standard preset emits a low-specificity foundational reset and theme
variables by default. `preflight: "on-demand"` retains the reset and emits only
variables referenced by generated utilities or the reset itself;
`preflight: false` disables both. Element-local
`reset:*` profiles remain explicit utilities and still generate without the
preflight. Implemented profiles cover `reset:h1`–`reset:h6`,
`reset:a|button|select|input-text|textarea`, and `reset:li|ol|ul|menu`. There is
no generic `reset:input` or CSS `all` reset.

`@teacss/preset-icons` loads qualified Iconify resources and generates pure-CSS
mask or background utilities with no runtime script.

`@teacss/rule-helpers` supplies framework-neutral builders, value parsers, and
constants for preset authors. Legacy property-side helper exports do not change
the suffix-only language contract.

## Package Boundaries

| Layer | Packages | Responsibility |
| --- | --- | --- |
| Engine | `@teacss/core`, `@teacss/config`, `@teacss/runtime`, `@teacss/autocomplete` | Parsing and generation, CSS-entry resolution, integration state, and completion candidates. |
| Addon (experimental) | `@teacss/addon` plus nine optional platform packages | Rust source extraction and incremental candidate indexing behind a coarse-grained napi-rs boundary, with nine native packages. |
| Merge | `@teacss/merge` | Generator-independent, browser-safe TypeScript/JavaScript class joining, conflict resolution, and plugin APIs; never addon-backed. |
| Presets | `@teacss/preset-standard`, `@teacss/preset-icons`, `@teacss/rule-helpers` | Official vocabulary and reusable preset-author mechanisms. |
| CSS adapters | `@teacss/directives`, `@teacss/vite`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/astro`, `@teacss/bun`, `@teacss/cli` | Shared directives plus build-system and command-line integration. |
| Tools | `@teacss/inspector`, `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode` | Development inspection and editor intelligence from transport-neutral service through LSP and VS Code. |
| Facade | `teacss` | Official `cn` plus `core`, `preset-standard`, `preset-icons`, `vite`, `astro`, `rsbuild`, `postcss`, and `bun` subpaths. |

Standard vocabulary is never hard-coded into Core. Low-level integration APIs
stay in their owning packages: `@teacss/directives/core` shares directive
semantics, and `@teacss/runtime/source-generation` shares Node source
aggregation. CLI, directives, inspector, language service/server, and the
separately packaged private VS Code extension are not implied `teacss/*`
subpaths.

## Runtime Class Merging

Merging is shape-driven and independent of CSS generation. All public merge
methods use the same pure TypeScript/JavaScript runtime in browsers and servers;
there is no Node-native conditional entry, addon probe, or platform binary on
their reachable dependency graph:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

- Only tokens with the same ordered condition sequence can conflict. By default,
  importance wins first; with equal importance, precise mode removes an earlier
  footprint only when the later one covers it. Preset plugins refine composite
  semantics, and surviving tokens keep their original order.
- Merge does not validate values or restore an earlier token when a winning
  value emits no CSS.
- `reset:*` forms one isolated conflict family: profiles replace one another
  without conflicting with ordinary property utilities.
- Canonical `icon:*` tokens share the icon footprint. Non-canonical forms are
  opaque, so different raw strings survive and exact duplicates keep only their
  last occurrence.
- The standard and icon presets export preset-local `cn` functions and
  self-contained merge plugins. The `teacss` `cn` composes both plugins;
  custom vocabularies compose plugins through `createMerger()`.

## Tooling and Quality Gate

Build integrations share the CSS entry, runtime, generator, and directives.
The inspector exposes live Vite data. Editor features flow from autocomplete
through the language service and stdio server to VS Code.

`bun run verify` is the shared CI and release gate: dependency audit, lint,
typecheck, Rust formatting/lints/tests, dependency-ordered builds, addon
Node/Bun and tarball checks, packaging checks, example builds,
generated-artifact checks, and tests. The packaging gate traverses every export
condition for all public merge entries and rejects addon, native binary, Node
builtin, asynchronous, and I/O dependencies.

The npm release workflow builds and aggregates the nine declared addon platform
packages, verifies every tarball, and requires target-environment native runtime
gates before publishing the fixed-version Nx project graph. Platform packages
are dependency-ordered before the thin `@teacss/addon` loader. On Apple Silicon
macOS, `bun run build:addon-release` cross-compiles, validates, and stages all
nine packages locally. It runs only the host-native smoke; target-environment
CI remains the publication gate for cross-built binaries.
