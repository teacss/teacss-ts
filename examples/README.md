# TeaCSS Examples

Small projects verify TeaCSS integrations. Tailwind projects are comparison
fixtures and do not import TeaCSS.

## Projects

- `react-vite`: React + Vite using `@teacss/vite`.
- `react-rsbuild`: React + Rsbuild using `@teacss/rsbuild`.
- `react-next`: React + Next.js using `@teacss/postcss`.
- `astro-basic`: Astro using `@teacss/astro`.
- `bun-build`: Bun's programmatic bundler using `@teacss/bun`.
- `cli-standalone`: Plain HTML with a standalone stylesheet from the `teacss-cli` command.
- `react-tailwind`: React + Tailwind comparison fixture.
- `astro-tailwind`: Astro + Tailwind comparison fixture.

## Usage

```sh
bun install
bun run --filter @example/react-vite build
```
