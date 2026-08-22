# @teacss/core

**The framework-neutral TeaCSS engine.**

## Purpose

`@teacss/core` parses colon-syntax tokens, resolves the shared `@` condition
axis, matches rules, and emits layered CSS. It owns mechanism only; presets own
the vocabulary.

Preset, integration, and tooling authors use this package directly. It does
not discover filesystem configuration, manage build-tool module lifecycles, or
provide runtime class composition; higher-level packages own those boundaries.
A negated condition stays unmatched when its owning resolver cannot express a
negative form; it is never silently emitted as the positive condition.

## Usage

```sh
bun add @teacss/core @teacss/preset-standard
```

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const generator = await createGenerator({
  presets: [presetStandard()],
});

const { css } = await generator.generate("p:4 bg-color:red-500@hover");
```

Large direct-input builds can cap concurrent token parsing to reduce peak memory:

```ts
const { css } = await generator.generate(tokens, {
  tokenConcurrency: 256,
});
```

The limit must be a positive integer. It is opt-in because custom asynchronous
rules may intentionally coordinate work across tokens; omitting it preserves the
existing unbounded scheduling behavior. Matched tokens and emitted CSS remain in
the same deterministic order as default scheduling; matched-token iteration
continues to follow input order. CSS string tie-breakers use
locale-independent UTF-16 code-unit order.

Most apps should install `teacss`. Use `@teacss/core` directly when building
presets, generators, or tooling.

Class-list integrations can use `splitClassTokens()` to split whitespace while
preserving spaces inside attached `[]` literal regions. It intentionally keeps
quotes, semicolons, and group syntax as ordinary token content; source
extraction remains a separate, broader boundary. The default source extractor
also recognizes valid unquoted HTML class values such as `class=p:4` and
distributes grouped conditions in HTML values such as
`class={p:4;m:2}@hover`. Braced attributes in JSX/TSX remain host expression
containers rather than HTML class groups. Known JavaScript, TypeScript, JSX,
TSX, and MDX file IDs stay on that host-source path, so invalid unquoted JSX
attributes are not reinterpreted as HTML. File-aware grouping treats
`.ts`/`.mts`/`.cts` as non-JSX host source and `.jsx`/`.tsx`/`.mdx` with JSX
raw-text semantics, avoiding ambiguous angle assertions and text delimiters.
Only `.tsx` applies TSX generic-arrow disambiguation; JSX, MDX, and mixed
documents retain their own or conservative auto-detection semantics.

Use `expandGroups()` when scanning host source, where valid TeaCSS groups may
sit inside JavaScript strings or arrays. Use `expandClassGroups()` only after a
class list has been isolated; it expands top-level groups while preserving
group-like braces inside attached `[]` values and `()` CSS functions.

Generic runtime class merging is intentionally separate from the generator:

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";
```

## Theme merging

Plain theme objects from presets and user configuration are deep-merged. A
non-plain theme, such as a class instance, is treated as one atomic value so its
prototype and private state remain valid: a later non-plain theme replaces an
earlier one, and an empty plain overlay leaves it unchanged. To replace it with
a plain theme, use a top-level `{ $reset: true, ... }` value. To combine
class-backed state with another theme, use `extendTheme` and perform the
class-aware merge there. A non-empty plain overlay on a non-plain theme is
rejected instead of manufacturing an invalid class instance.

## Transactional configuration

Runtime integrations that reload configuration can stage work without mutating
the live generator:

```ts
const prepared = await generator.prepareConfig(nextConfig);
const candidates = await prepared.generator.applyExtractors(source, id);

if (validationPassed) generator.commitConfig(prepared);
```

`prepared.generator` is isolated but shares the candidate resolved config that
will be committed. `commitConfig()` returns `false` when a newer preparation has
superseded the candidate or the candidate generator was reconfigured. The
prepared snapshot is frozen, while its resolved config remains mutable for
staged transformer work. A successful commit keeps the live generator identity
and notifies every `config` observer; preparation and failed validation emit
nothing. Observer failures are reported as diagnostics after the commit and do
not roll the active configuration back.

## Preflight context

Preset preflights receive the generator and theme through their `getCSS(context)`
callback. `context.generated` additionally exposes the utilities produced by the
current `generate()` call after postprocessing, including cache hits and excluding
preflights. Demand-driven preflights can inspect this read-only list without
sharing mutable state across generation calls.

## Parent at-rule ordering

Tooling that re-serializes parsed utilities outside `generate()` can order
parent blocks exactly as generation does:

```ts
import { compareParentAtRules } from "@teacss/core";

const ordered = [...blocks.keys()].sort((a, b) => compareParentAtRules(generator.parentOrders, a, b));
```

An explicit `parentOrders` entry wins. Otherwise plain `@media` width queries
cascade mobile-first — `min-width` ascending, `max-width` descending, all
case-insensitive — and every other parent keeps lexicographic order ahead of
them. `@container (min-width: ...)`, `@media not (min-width: ...)`, and a width
that is not a length at all — `calc()`, `var()`, a malformed value — are not
width queries, so none of them is placed by a width.

Two widths compare only on a shared scale. Every unit with a fixed pixel ratio
shares one — `px`, `rem`, `em` (both against the initial font size, so 16px),
and the absolute `in` / `pt` / `pc` / `cm` / `mm` / `q` — so `48rem` and `768px`
are one width and `96pt` cascades ahead of `640px`. A unit whose pixel value
depends on the viewport or the font, such as `vw` or `ch`, gets its own scale:
`9vw` orders ahead of `10vw`, but nothing here can say where either sits
relative to `640px`, so the scales are kept apart rather than interleaved on a
guess. `comparableWidth` is exported for a consumer that has to reduce the same
widths itself.

## Status

Pre-1.0. Public engine APIs may change before the stable release.
