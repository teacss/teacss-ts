# TeaCSS Workspace

This repository is now organized as a workspace. The publishable packages live in `packages/core` as `@teacss/core` and `packages/cli` as `@teacss/cli`.

## Structure

- `packages/core`: core package source, build config, and package manifest.
- `packages/cli`: CLI package source, build config, and package manifest.
- `examples`: workspace-level examples that import `@teacss/core`.

## Commands

- `bun run build`: build `@teacss/core` and `@teacss/cli`.
- `bun test`: run tests from the workspace root.
- `bun run start`: run the example entry with watch mode.

## Release

This workspace uses Nx release with a fixed version strategy, so `@teacss/core` and `@teacss/cli` always share the same version.

- Release defaults live in `nx.json`, including the publish dist-tag.
- `bun run release`: runs the standard Nx release flow for the workspace.

For the first tagged release, run `bun run release -- patch --first-release`.

## License

MIT © BILLGO. See LICENSE for details.
