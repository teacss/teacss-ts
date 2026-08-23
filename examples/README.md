# TeaCSS Examples

**Small projects for verifying TeaCSS integrations.**

These examples exercise the public `teacss` package and keep Tailwind examples
nearby for side-by-side integration comparison.

## Projects

- `react-vite`: React + Vite using `@teacss/vite`.
- `react-rsbuild`: React + Rsbuild using `@teacss/rsbuild`.
- `react-next`: React + Next.js using `@teacss/postcss` in string form.
- `astro-basic`: Astro using `@teacss/astro`.
- `bun-build`: Bun's programmatic bundler using `@teacss/bun`.
- `cli-standalone`: Plain HTML with a standalone stylesheet from `@teacss/cli`.
- `react-tailwind`: React + Tailwind comparison fixture.
- `astro-tailwind`: Astro + Tailwind comparison fixture.

Tailwind examples intentionally do not import TeaCSS.

## Usage

```sh
bun install
bun run --filter @example/react-vite build
```

## Status

Keep examples small and focused on integration behavior.
