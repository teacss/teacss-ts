# Integration Authors

Applications use `cn` and `recipe` from `teacss`. Libraries can directly
re-export the same runtime from `@teacss/classes`:

```ts
export { cn, recipe, omitAttributes } from "@teacss/classes";
export type { ClassValue, Merger, Reciper, ClassProp, VariantProps } from "@teacss/classes";
```

## Preserve Extension Identity

`@teacss/classes` owns fixed Standard + Icons merging and the recipe registry.
`teacss` re-exports the same function objects. Two facade copies resolving to
one classes module can share parents; two physical classes copies cannot.
There is no global registry or external merger injection.

Recipe libraries should peer-depend on and externalize `@teacss/classes`,
including when their application entry uses `teacss`. Do not bundle a private
copy into an extendable recipe library. `VariantProps` is type-only and has no
runtime identity requirement. `Merger` and `Reciper` are callable type contracts.

Custom CSS presets and shortcuts remain generator features. Classes knows only
its built-in cross-prefix rules: unknown declarations merge by prefix, and bare
names retain separate identities. Handle additional application conflicts
explicitly before the final merge without pre-merging built-in fragments.

## Rule ownership

Ordinary rules require `parseClassToken(token).keyword === false`: a top-level
colon, not full CSS validation. Static bare registrations throw `TypeError`;
dynamic handlers cannot consume bare input. Use `shortcuts` for bare output,
including CSS-object handlers. Layer and `internal` metadata grant no exception.

`makeStaticRules` / `makeGlobalRules` accept prefix strings/arrays and nonempty
values, emitting `prefix:value`. `false`, `bareExclude`, and empty values throw.
Prefixes count toward validation: `red` with `prefix: "color:"` is valid;
`prefix: "x-"` cannot make a bare rule valid.

## Related Low-Level APIs

`configResolved` awaits preset hooks in order, then the user hook. Failures
abort; rule indexes rebuild after success.

Custom CSS adapters can reuse the directive primitives:

```ts
import {
  type ApplyHost,
  formatMissingApplyTokens,
  missingApplyTokens,
  prepareApplyUtilities,
  renderStandaloneApplyUtility,
  resolveApplyTokens,
  resolveCssFunction,
  resolveScreenQuery,
} from "@teacss/directives/core";
import type { TeacssGenerator } from "@teacss/core";
```

`resolveApplyTokens` takes token names that are already expanded, so the adapter
owns the two steps before it. Turn the directive's body text into names with
`splitClassTokens(expandVariantGroup(expandClassGroups(body)))` — all three from
`@teacss/core` — or `{a;b}@cond` group syntax resolves to nothing. Resolve
`theme()` in the same body first, with
`transformThemeFn(body, generator.config.theme, throwOnMissing)` from
`@teacss/rule-helpers`: the declaration-level walker cannot reach inside a
utility that `@apply` is about to remove.

The minimal `@apply` flow is asynchronous and must branch on the prepared
utility kind:

```ts
async function compileApply(
  classNames: string[],
  generator: TeacssGenerator,
  host: ApplyHost,
  filename?: string,
) {
  const resolved = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(resolved);
  if (missing.length) throw new Error(formatMissingApplyTokens(missing));

  return prepareApplyUtilities(resolved, generator.parentOrders).map(
    (utility) =>
      utility.kind === "inline"
        ? utility.body
        : utility.kind === "top-level"
          ? utility.body
          : renderStandaloneApplyUtility(host, utility, filename),
  );
}
```

`inline` bodies can be inserted into the host declaration block.
`standalone` utilities carry a selector or parent condition and must be
rendered with the parsed host selector information in `ApplyHost`. Pass the
CSS filename so fixed dependency selectors and mode scope boundaries stay global in CSS Modules
while the application host class remains local. `top-level` bodies belong outside
the host. Use `generateApplyPreflights(generator, generated, filename)` from the
same entry to carry on-demand variable dependencies with `@apply` output.

`resolveCssFunction(generator, node, readSourceRange, throwOnMissing)` resolves
one CSS-tree `FunctionNode` for `theme()` or `icon()` without mutating source.
`readSourceRange(start, end)` must return the original source slice for those
offsets. The final boolean defaults to `true`; pass `false` to receive
`undefined` for a missing value instead of throwing. When the result is
`undefined`, the adapter must leave the original function source unchanged:

```ts
await resolveCssFunction(generator, node, (start, end) => source.slice(start, end), true);
```

- `resolveScreenQuery(name, theme)` returns the media condition for `md`,
  `lt-md`, or `at-md`-style breakpoint names.

Use `compareParentAtRules(generator.parentOrders, a, b)` for CSS ordering.
Negation (even escaped `not`) and unreadable widths are nonnumeric.

Node-based adapters can reuse source aggregation:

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

`generateSources(generator, files, sources, options?)` extracts each file,
unions tokens, and generates once; keep `files[index]` aligned with
`sources[index]`. It re-extracts after config/extractor changes, guarding stale
warnings. For custom extraction, Core `generate()` accepts
`isInputCurrent: () => revision === captured`: synchronous, side-effect-free,
boolean. False rejects; refresh input before retrying. Errors propagate.
Repeated checks cannot undo completed hooks or warnings.

`applyExtractors` keeps `CountableSet` typing; the default is `Set`.
Counts survive no-ops.
For boolean `extendedInfo`, narrow `matched` with `instanceof Map`.
