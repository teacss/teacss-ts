# TeaCSS Examples

These are small workspace examples for validating the public `teacss` meta package.
They intentionally import from `teacss/*` instead of internal `@teacss/*` packages.

## Projects

- [`react-vite`](./react-vite): React app using `pluginTeacss` from `teacss/vite`, `virtual:teacss.css`, `@apply`, and runtime `cn`.
- [`react-rsbuild`](./react-rsbuild): React app using `pluginTeacss` from `teacss/rsbuild`, a normal CSS entry with `@teacss`, `@apply`, and runtime `cn`.
- [`astro-basic`](./astro-basic): Astro site using `pluginTeacss` from `teacss/astro`, automatic stylesheet injection, and `@apply`.

## Run

```sh
bun install
bun run --filter @example/react-vite build
bun run --filter @example/react-rsbuild build
bun run --filter @example/astro-basic build
```
