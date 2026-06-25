# TeaCSS

TeaCSS is a colon-syntax atomic CSS toolkit built around one unified `@` condition axis, organized as a Bun workspace.

```txt
p:4                    padding from the spacing scale
bg-color:red-500        background color from the palette
m:-2                   value-side negative spacing
bg-color:red-500@hover  condition relative to the styled element
p:4@md                 responsive condition
{p:4;text-color:red-500}@hover   local grouping
```

Utilities read like declarations (`p:4`, `bg-color:red-500`), and every condition — pseudo-classes, media/container queries, relations, arbitrary selectors — attaches through `@cond`. The boundary: **core owns the mechanism, presets own the vocabulary.**

## Packages

Grouped by role; see each package's own README for API details.

- **`packages-engine/*`** (mechanism) — `core`, `runtime`, `config`, `autocomplete`.
- **`packages-presets/*`** (vocabulary) — `preset-standard`, `preset-icons`, `rule-helpers`.
- **`packages-integrations/*`** (tooling) — `cli`, `postcss`, `vite`, `astro`, `directives`, `language-service`, `language-server`, `vscode`.

## Commands

| Command | Description |
| --- | --- |
| `bun test` | Run the workspace test suite (gate + suite). |
| `bun run test:rules` | Run the `preset-standard` rule tests. |
| `bun run build` | Build all packages. |
| `bun run typecheck` | Type-check from the root. |
| `bun run docs:start` / `docs:build` | Storybook gallery — dev on `:3000` / static build. |
| `bun run release` | Nx release (fixed version; runs test + build first). |

## Documentation

- **Humans** — [usage](./docs/knowledge/usage.md), [vocabulary](./docs/knowledge/vocabulary.md), [knowledge index](./docs/knowledge/index.md).
- **Agents** — [AGENTS.md](./AGENTS.md), [skills/llms.md](./skills/llms.md).
- **Direction** — [docs/proposals/](./docs/proposals/index.md) (language direction and the implemented-feature record).

## Status

Pre-1.0 and under active development — syntax and APIs may change. MIT © Billgo ([LICENSE](./LICENSE)).
