# TeaCSS

TeaCSS is a colon-syntax atomic CSS toolkit. A class reads like one CSS
declaration, and state, responsive behavior, relations, and arbitrary selectors
all use the same `@` condition axis.

```txt
p:4                     padding from the spacing scale
bg-color:red-500        background color from the palette
m:-2                    negative margin value
bg-color:red-500@hover  conditional style on hover
p:4@md                  responsive condition
{p:4;text-color:red-500}@hover   local grouping
```

The design goal is predictability. TeaCSS favors explicit, stable syntax over
short aliases so both humans and language models can infer output with little
guesswork. Core owns the mechanism; presets own the vocabulary.

## Packages

Most projects should install the all-in-one [`teacss`](./packages-integrations/teacss)
package and use subpath imports:

```ts
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss()],
};
```

Main package groups:

- `packages-engine/*`: core engine, runtime, config loading, autocomplete.
- `packages-presets/*`: standard vocabulary, icons, rule helpers.
- `packages-integrations/*`: CLI, build plugins, editor tooling, inspector, and the `teacss` meta package.

## Commands

| Command | Purpose |
| --- | --- |
| `bun test` | Run workspace tests. |
| `bun run test:rules` | Run `preset-standard` rule tests. |
| `bun run build` | Build all packages. |
| `bun run typecheck` | Type-check the workspace. |
| `bun run docs:start` | Start the Storybook documentation gallery. |
| `bun run release` | Run the Nx release flow. |

## Documentation

- Usage: [docs/knowledge/usage.md](./docs/knowledge/usage.md)
- Vocabulary: [docs/knowledge/vocabulary.md](./docs/knowledge/vocabulary.md)
- Design record: [docs/proposals/v00-teacss.md](./docs/proposals/v00-teacss.md)
- Benchmarks: [bench/RESULTS.md](./bench/RESULTS.md)
- Examples: [examples](./examples)
- Agent and contribution rules: [AGENTS.md](./AGENTS.md)

## Status

TeaCSS is pre-1.0 and under active development. Syntax and public APIs may change
before a stable release.

MIT. See [LICENSE](./LICENSE).
