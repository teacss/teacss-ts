# TeaCSS

TeaCSS is a colon-syntax atomic CSS toolkit built around one unified `@` condition axis.

It is organized as a Bun workspace for the core language engine, standard preset, CLI, PostCSS integration, language tooling, and shared helpers.

```txt
p:4              padding from the spacing scale
bg:red-06        background color from the palette
m:-2             value-side negative spacing
bg:red-06@hover  condition relative to the styled element
p:4@md           responsive condition
{p:4;c:red-06}@hover   local grouping
```

## Start Here

For humans:

- Read this README for the workspace role, package map, commands, and development workflow.
- Read [docs/knowledge/usage.md](./docs/knowledge/usage.md) for the practical implemented syntax guide.
- Read [docs/knowledge/vocabulary.md](./docs/knowledge/vocabulary.md) for the `presetStandard` utility vocabulary.
- Read [docs/knowledge/vocabulary-coverage.md](./docs/knowledge/vocabulary-coverage.md) for standard preset coverage tracking.
- Read [docs/proposals/index.md](./docs/proposals/index.md) for language direction and design decisions.
- Read [docs/knowledge/index.md](./docs/knowledge/index.md) for reusable project knowledge.

For AI agents:

- Read [AGENTS.md](./AGENTS.md) for repository rules.
- Read [docs/knowledge/index.md](./docs/knowledge/index.md), then [docs/memory/index.md](./docs/memory/index.md).
- Read [skills/llms.md](./skills/llms.md) for the compact TeaCSS contract.
- Use [skills/teacss/SKILL.md](./skills/teacss/SKILL.md) when the agent runtime supports skills.
- Check [docs/proposals/v00-teacss.md](./docs/proposals/v00-teacss.md) — the consolidated implemented-feature record — before changing syntax, CLI behavior, or package-facing contracts.

## Package Role

TeaCSS provides a small, predictable CSS generation system with two core ideas:

- **Colon syntax**: utilities read like declarations, such as `p:4`, `bg:red-06`, and `m:-2`.
- **The `@` condition axis**: pseudo-classes, pseudo-elements, relations, media queries, container queries, and arbitrary selectors all attach through `@cond`.

The design boundary is:

> Core owns the mechanism. Presets own the vocabulary.

`@teacss/core` parses tokens, resolves conditions, runs configured rules, and emits layered CSS. Presets such as `@teacss/preset-standard` define utility names, theme values, color palettes, and condition resolvers.

## Workspace Packages

Packages are grouped by role (UnoCSS-style): `packages-engine/*` (mechanism),
`packages-presets/*` (vocabulary), and `packages-integrations/*` (tooling).

**`packages-engine/`** — the mechanism and shared infrastructure:

| Package | Role |
| --- | --- |
| `@teacss/core` | Framework-agnostic parser, generator, condition resolver, layers, shortcuts, recipes, config primitives, plus low-level utilities (markers, hash, env, source helpers). |
| `@teacss/runtime` | Build-pipeline runtime: context, content extraction, transformers, output layering. |
| `@teacss/config` | Shared config loading support. |
| `@teacss/autocomplete` | Suggestion engine. |

**`packages-presets/`** — the vocabulary:

| Package | Role |
| --- | --- |
| `@teacss/preset-standard` | Standard utility vocabulary, theme, palette, condition resolvers, and dark-mode behavior. |
| `@teacss/preset-icons` | Pure-CSS icon utilities. |
| `@teacss/rule-helpers` | Helpers for authoring preset rules: value/color parsing (colors, brackets), `theme()`/`icon()` resolution, pseudo/variant matchers. |

**`packages-integrations/`** — tooling and how TeaCSS plugs into build pipelines and editors:

| Package | Role |
| --- | --- |
| `@teacss/cli` | `teacss` command for scanning source files and generating CSS. |
| `@teacss/postcss` | PostCSS integration for TeaCSS. |
| `@teacss/vite` | Vite plugin (global mode) for TeaCSS. |
| `@teacss/astro` | Astro integration for TeaCSS. |
| `@teacss/directives` | Source transformer support for TeaCSS directives. |
| `@teacss/language-service` | Transport-agnostic editor intelligence (semantic tokens, completion, hover, colors). |
| `@teacss/language-server` | LSP adapter over `@teacss/language-service`. |
| `teacss` (`packages-integrations/vscode`) | VS Code extension (bundles the language server). |

## Current Public Surface

The root workspace is private. Publishable package metadata lives under the
`packages-engine/*`, `packages-presets/*`, and `packages-integrations/*` groups.

Use package-level READMEs for user-facing API details:

- [`packages-engine/core/README.md`](./packages-engine/core/README.md)
- [`packages-presets/preset-standard/README.md`](./packages-presets/preset-standard/README.md)
- [`packages-integrations/cli/README.md`](./packages-integrations/cli/README.md)
- [`packages-integrations/postcss/README.md`](./packages-integrations/postcss/README.md)

## Commands

| Command | Description |
| --- | --- |
| `bun run docs:start` | Starts the Storybook docs gallery on port `3000`. |
| `bun run docs:build` | Builds the static Storybook gallery into `storybook-static/`. |
| `bun run build` | Builds all workspace packages. |
| `bun test` | Runs the workspace test suite. |
| `bun run test:rules` | Runs the `packages-presets/preset-standard` rule tests. |
| `bun run typecheck` | Runs TypeScript type checking from the workspace root. |
| `bun run release` | Runs the standard Nx release flow for the workspace. |

There is currently no root `lint` or `check` script. Use the real scripts above unless the workspace scripts are updated.

## Release

This workspace uses Nx release with a fixed version strategy. The releasable packages are configured in [`nx.json`](./nx.json) and are versioned together.

The release flow runs `bun test` and `bun run build` before publishing.

For the first tagged release, run:

```bash
bun run release -- patch --first-release
```

## Documentation Map

| Location | Purpose |
| --- | --- |
| `README.md` | Short workspace entry point for humans and AI agents. |
| `AGENTS.md` | Actionable AI operating rules for this repository. |
| `docs/knowledge/usage.md` | Practical implemented syntax guide. |
| `docs/knowledge/vocabulary.md` | Detailed standard preset vocabulary reference. |
| `docs/knowledge/vocabulary-coverage.md` | Standard preset coverage tracking. |
| `docs/proposals/` | Language proposals, direction, tradeoffs, and the consolidated implemented-feature record. |
| `docs/specs/` | Executable behavior contracts and acceptance criteria for future behavior. |
| `docs/knowledge/` | Background, architecture notes, design rationale, and reusable project knowledge. |
| `docs/knowledge/catalogs/` | Primers for the shared third-party dependencies in the workspace `catalog`. |
| `docs/memory/` | Short durable project rules future agents should remember. |
| `docs/guides/` | Operational material (doc-editing conventions, verification workflow) kept out of `AGENTS.md`. |
| `skills/` | Agent-facing compact contracts and skill instructions. |

## Status

TeaCSS is under active development and remains pre-1.0. Syntax, package APIs, and CLI behavior may change before a stable release. Document only implemented behavior, approved proposals, or clearly marked pending decisions.

## License

MIT © Billgo. See [LICENSE](./LICENSE) for details.
