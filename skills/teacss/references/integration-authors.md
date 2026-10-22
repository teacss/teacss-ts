# Integration Authors

For library and adapter authors. Application setup is in
[build integrations](integrations.md).

## Runtime identity

Libraries can re-export the runtime from `@teacss/classes`:

```ts
export { cn, recipe, omitAttributes } from "@teacss/classes";
export type { ClassValue, Merger, Reciper, ClassProp, VariantProps } from "@teacss/classes";
```

`@teacss/classes` owns fixed merging (including Official numbered typography) and recipes.
The `teacss` development tool does not re-export it. Recipe extension requires
one loaded classes module; two physical copies cannot share parents. There is
no global registry or external merger injection.

Peer-depend on and externalize `@teacss/classes` in extendable recipe libraries,
and install it directly in applications. `VariantProps` is type-only; `Merger`
and `Reciper` are callable type contracts.

Custom presets and shortcuts affect generation, not the fixed merge policy.
See [class merging](classes.md) before composing application-specific conflicts;
keep built-in fragments intact until the final merge.

## Rule ownership

Ordinary rules require a top-level colon
(`parseClassToken(token).keyword === false`). This is a syntax gate, not full
CSS validation. Static bare registrations throw `TypeError`; dynamic handlers
cannot consume bare input. Register bare output as `shortcuts`, including
CSS-object handlers. Layer and `internal` metadata grant no exception.

`makeStaticRules` / `makeGlobalRules` accept prefix strings/arrays and nonempty
values, emitting `prefix:value`. `false`, `bareExclude`, and empty values throw.
Prefixes count toward validation: `red` with `prefix: "color:"` is valid;
`prefix: "x-"` cannot make a bare rule valid.

`configResolved` awaits preset hooks in order, then the user hook. Failures
abort; rule indexes rebuild after success.

## CSS adapters

### `@apply`

Resolve the directive body in this order:

1. Resolve embedded `theme()` with
   `transformThemeFn(body, generator.config.theme, throwOnMissing)` from
   `@teacss/rule-helpers`. A later declaration walker cannot reach utilities
   removed by `@apply`.
2. Expand and split groups with
   `splitClassTokens(expandVariantGroup(expandClassGroups(body)))`; all three
   helpers come from `@teacss/core`.
3. Resolve the resulting names, then prepare and place each utility by kind:

```ts
import {
  type ApplyHost,
  formatMissingApplyTokens,
  missingApplyTokens,
  prepareApplyUtilities,
  renderStandaloneApplyUtility,
  resolveApplyTokens,
} from "@teacss/directives/core";
import type { TeacssGenerator } from "@teacss/core";

async function compileApply(
  classNames: string[],
  generator: TeacssGenerator,
  host: ApplyHost,
  filename?: string,
) {
  const resolved = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(resolved);
  if (missing.length) throw new Error(formatMissingApplyTokens(missing));

  return prepareApplyUtilities(resolved, generator.parentOrders).map((utility) => ({
    kind: utility.kind,
    css: utility.kind === "standalone"
      ? renderStandaloneApplyUtility(host, utility, filename)
      : utility.body,
  }));
}
```

| Kind | Placement |
| --- | --- |
| `inline` | Inside the host declaration block |
| `standalone` | Outside the host, rendered with its parsed `ApplyHost` selectors |
| `top-level` | Outside the host |

Pass the CSS filename to keep dependency selectors, html mode selectors and aliases global
in CSS Modules while the host class stays local. Include on-demand variable
dependencies with `generateApplyPreflights(generator, generated, filename)`
from the same package entry.

### CSS functions and ordering

Import `resolveCssFunction` and `resolveScreenQuery` from
`@teacss/directives/core`.

`resolveCssFunction(generator, node, readSourceRange, throwOnMissing)` resolves
one CSS-tree `FunctionNode` for `theme()` or `icon()` without mutating source.
The source callback must return original offsets:

```ts
await resolveCssFunction(generator, node, (start, end) => source.slice(start, end), true);
```

The final boolean defaults to `true` (throw on missing). With `false`, an
`undefined` result means leave the original function unchanged.

`resolveScreenQuery(name, theme)` returns the media condition for `md`,
`lt-md`, or `at-md`-style breakpoints.

Use `compareParentAtRules(generator.parentOrders, a, b)` for CSS ordering.
Negation (even escaped `not`) and unreadable widths are nonnumeric.

## Source aggregation

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

`DEFAULT_SOURCE_IGNORE` excludes dependency/build outputs for implicit discovery.
Explicit `@source` globs remain authoritative unless the application supplies
ignore patterns. `readSourceFile()` returns empty for files deleted during a
watch cycle and rethrows other errors.

`generateSources(generator, files, sources?, options?)` extracts files, unions
tokens, and generates once. Omit `sources` and the runtime reads the files (one
native call under the Rust engine); when supplied, keep `files[index]` aligned
with `sources[index]`. It re-extracts after config/extractor changes to avoid
stale warnings.

For custom extraction, Core `generate()` accepts
`isInputCurrent: () => revision === captured`. Keep this callback synchronous
and side-effect-free. False rejects generation; refresh input before retrying.
Callback errors propagate. Checks cannot undo completed hooks or warnings.

`applyExtractors` defaults to `Set` and preserves supplied `CountableSet` counts
on no-ops. For boolean `extendedInfo`, narrow `matched` with `instanceof Map`.
