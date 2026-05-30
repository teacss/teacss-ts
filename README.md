# TeaCSS Workspace

TeaCSS is a Bun workspace for the core language, CLI, presets, transformers, and integration packages.

## Structure

- `packages/*`: workspace packages, including publishable packages such as `@teacss/core`, `teacss` (the CLI), `@teacss/postcss`, and shared helpers used across the repo.
- `stories`: Storybook stories for workspace packages.
- `examples`: small example entrypoints and experiments.

## Commands

- `bun run start`: start Storybook on port `3000`.
- `bun run build`: build all workspace packages.
- `bun test`: run the workspace test suite.
- `bun run lint`: run Biome checks across the repository.
- `bun run typecheck`: run the TypeScript type checker from the workspace root.
- `bun run release`: run the standard Nx release flow for the workspace.

## Release

This workspace uses Nx release with a fixed version strategy, so the releasable packages listed in `nx.json` are versioned together.

- Release defaults live in `nx.json`, including the publish dist-tag.
- The release flow runs `bun test` and `bun run build` before publishing.

For the first tagged release, run `bun run release -- patch --first-release`.

## License

MIT © BILLGO. See LICENSE for details.
