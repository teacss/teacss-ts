# TeaCSS Examples

Small workspace projects used to verify the public `teacss` package and compare
TeaCSS against Tailwind baselines.

## Projects

- [`react-vite`](./react-vite): React + Vite using `teacss/vite`.
- [`react-rsbuild`](./react-rsbuild): React + Rsbuild using `teacss/rsbuild`.
- [`astro-basic`](./astro-basic): Astro using `teacss/astro`.
- [`react-tailwind`](./react-tailwind): React + Tailwind comparison fixture.
- [`astro-tailwind`](./astro-tailwind): Astro + Tailwind comparison fixture.

Tailwind examples intentionally do not import TeaCSS.

## Build

```sh
bun install
bun run --filter @example/react-vite build
bun run --filter @example/react-rsbuild build
bun run --filter @example/astro-basic build
bun run --filter @example/react-tailwind build
bun run --filter @example/astro-tailwind build
```
