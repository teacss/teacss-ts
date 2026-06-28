# TeaCSS Examples

These are small workspace examples for validating the public `teacss` meta package.
They intentionally import from `teacss/*` instead of internal `@teacss/*` packages.
Tailwind examples are baseline fixtures for performance comparison and intentionally do not depend on `teacss`.

## Projects

- [`react-vite`](./react-vite): React app using `pluginTeacss` from `teacss/vite`, `virtual:teacss.css`, `@apply`, and runtime `cn`.
- [`react-tailwind`](./react-tailwind): React + Vite app using Tailwind's Vite plugin as a comparison baseline.
- [`react-rsbuild`](./react-rsbuild): React app using `pluginTeacss` from `teacss/rsbuild`, a normal CSS entry with `@teacss`, `@apply`, and runtime `cn`.
- [`astro-basic`](./astro-basic): Astro site using `pluginTeacss` from `teacss/astro`, automatic stylesheet injection, and `@apply`.
- [`astro-tailwind`](./astro-tailwind): Astro site using Tailwind's Vite plugin as a comparison baseline.

## Run

```sh
bun install
bun run --filter @example/react-vite build
bun run --filter @example/react-tailwind build
bun run --filter @example/react-rsbuild build
bun run --filter @example/astro-basic build
bun run --filter @example/astro-tailwind build
```
