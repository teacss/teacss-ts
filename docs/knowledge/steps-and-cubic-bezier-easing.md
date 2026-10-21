# Steps and cubic Bézier easing

TeaCSS validates easing syntax independently of browser support. This audit
records intended optimization semantics and remaining host defects, extending
the [single-stop linear investigation](linear-easing-single-stop.md).
The sources and Playwright 1.63.0 engines below were inspected on 2026-10-18.

## Intended behavior

[CSS Easing Level 2](https://drafts.csswg.org/css-easing-2/#step-easing-functions)
requires a literal integer count of at least one for `steps()`, or two for
`jump-none`. Decimal and exponent spellings such as `1.0` and `1e0` are not
integer tokens. The optional position defaults to `end`; `start` and `end`
alias `jump-start` and `jump-end`. Empty arguments and unknown positions fail.

[The cubic Bézier grammar](https://drafts.csswg.org/css-easing-2/#cubic-bezier-easing-functions)
requires four numbers. The first and third (x coordinates) are in `[0,1]`;
the second and fourth (y coordinates) are unrestricted and can produce overshoot.
Percentages and lengths are not numbers in these positions.

[CSS Values numeric functions](https://drafts.csswg.org/css-values-4/#numeric-functions)
separates literal restrictions from calculated results: correctly typed numeric
functions remain valid when their result needs clamping. Integer contexts round,
with half values rounding toward positive infinity. Thus `steps(calc(1.5))`
means two steps, `steps(calc(0))` clamps to one, and
`steps(calc(1),jump-none)` clamps to two. Bézier x calculations clamp to `[0,1]`.
[Typed arithmetic](https://drafts.csswg.org/css-values-4/#calc-type-checking)
allows length divided by length to yield a number. TeaCSS leaves evaluation to CSS.

[CSS tokenization](https://drafts.csswg.org/css-syntax-3/#tokenization)
decodes escapes in function identifiers and consumes comments between tokens.
Comments do not join adjacent tokens: `steps(1/**/0)` is invalid.
[Variable substitution](https://drafts.csswg.org/css-variables-1/#using-variables)
can supply a step position or a complete comma-separated argument list.
These are CSS declarations pending substitution; acceptance cannot guarantee
that a custom property's eventual value has a valid easing type or range.

## Three-engine observations

| Case | Chromium 153.0.8010.12 | Firefox 155.0 | WebKit 26.6 |
| --- | --- | --- | --- |
| Literal steps, all six positions, integer rounding | Expected output | Expected output | Expected output |
| Escaped names; argument-boundary comments | Accepted | Accepted | Accepted |
| Variable position / complete argument list | Resolves in CSS | Resolves in CSS | Resolves in CSS |
| Literal invalid counts, x ranges, arity or numeric types | Rejected | Rejected | Rejected |
| Bézier y overshoot | Preserved | Preserved | Preserved |
| `steps(calc(0))` / `steps(calc(-2))` | Clamps to 1 | Fails to clamp | Clamps to 1 |
| `steps(calc(1),jump-none)` | Rejected | Rejected | Clamps to 2 |
| `cubic-bezier(calc(-1),0,calc(2),1)` | Rejected | Rejected | Clamps x to 0 and 1 |
| `steps(calc(2px / 1px))` | Two steps | Rejected | Two steps |
| `cubic-bezier(calc(0px / 1px),0,1,1)` | Identity | Rejected | Identity |

Each case checks `CSS.supports` for animation and transition, CSSOM assignment,
generated CSS in four output modes, and sampled Web Animations output.
Raw `var()` easing is rejected by Web Animations in all three engines; sampling
its CSS-computed value verifies that substitution actually produced the intended
curve. This API distinction is separate from CSS declaration validity.

Firefox serializes the calculated counts as `steps(0)` and `steps(-2)`.
In the 100px transform probe, the zero-count curve produces output around
`3.40282e36` after normalization; the negative-count curve produces constant one.
Neither agrees with the required one-step curve. These are recorded browser
conformance failures, not reasons to narrow TeaCSS syntax.

## Fixes and coverage

Three failing helper tests established the validator defects before the fix:
escaped function names, comments at argument boundaries, and substitutions in
step-position / complete Bézier-argument positions. Function recognition now
uses the shared complete-function parser. Boundary trivia is removed only for
validation, without joining tokens or manufacturing spaces in calculations.
Except for the calculated Bézier x guards described below, emitted CSS keeps
the authored spelling and comments. The shared substitution
validator also rejects top-level `;` and `!` in fallback values, while preserving
those characters inside strings, comments and nested blocks.

Helper and direct animation/transition rule tests cover these fixes, malformed
controls, literal range restrictions, unrestricted y, calculated clamping and
typed division. No tests or production paths were removed. The browser fixture
checks exact step boundaries (including just before and after a jump), every
position, and negative / greater-than-one Bézier output using transforms so
opacity clamping cannot conceal overshoot. Sample tolerance is 0.001px on a
100px animation. Specified `jump-start` / `start` and `jump-end` / `end` aliases
are equivalent when comparing minified output.

Run `node scripts/check-browser.mjs`. Results and versions are saved in
`.cache/browser-checks/regressions-report.json`. Syntax support gaps remain
observations: if an engine adds support, its output must meet the spec samples.
The two known Firefox count failures are explicitly reported as
`knownDiscrepancies` in both the log and JSON, with actual and expected samples;
all other supported output is asserted. Corrected Firefox behavior clears those
entries automatically. `bun run verify` covers helper and generator tests.

The complete four-mode regression probe now passes in all three engines:
Chromium has 1,888 assertions, Firefox has 1,872 plus the two reported count
discrepancies per mode, and WebKit has 1,904. The Standard, theme, spacing and Official checks pass in all three engines.
The authored-CSS gate below also checks native Vite imports.

## Lightning CSS optimization correction

Lightning CSS 1.33.0
rewrites `cubic-bezier(calc(-1),0,calc(2),1)` to
`cubic-bezier(-1,0,2,1)`. WebKit accepts the original and rejects the optimized
form, falling back to `ease`. This happens even with `minify: false`.
Its [easing parser](https://github.com/parcel-bundler/lightningcss/blob/v1.33.0/src/values/easing.rs)
reads each coordinate as a
[CSS number](https://github.com/parcel-bundler/lightningcss/blob/v1.33.0/src/values/number.rs),
eagerly folding calculations without retaining the x range or the distinction
between a literal and a calculated result. A minimal upstream reproduction is:

```js
import { transform } from "lightningcss";
console.log(transform({
  filename: "easing.css",
  code: Buffer.from(".a{animation-timing-function:cubic-bezier(calc(-1),0,calc(2),1)}"),
  minify: true,
}).code.toString());
```

Standard now makes the implicit range explicit: a mathematical x argument emits
`clamp(0,<original math>,1)`. Lightning CSS folds the example to the valid,
equivalent `cubic-bezier(0,0,1,1)`. A second optimizer pass preserves that result,
so build adapters can process generated CSS more than once. The same internal
value guard is shared by Standard and the authored-CSS integration guards below.

The correction applies to the four animation/transition timing and shorthand
properties, including declarations in generated keyframes. It does not clamp
literal x coordinates, unrestricted y coordinates, or direct `var()`/`env()`
token substitutions; doing so could make invalid literals valid. Custom-property
definitions, strings, URLs, selectors and feature queries remain unchanged.
Other functions remain opaque, including the query tokens inside
[`if()`](https://drafts.csswg.org/css-values-5/#if-notation); substitution fallbacks
can still contain an easing value. Unresolved numerical math stays in CSS for
runtime evaluation.

The original failing case remains in all four browser modes. Its original syntax
is still probed independently. Generated output is compared with an independently
authored, spec-equivalent literal reference, then sampled for both timing
properties. Added cases cover `min()`/`max()` and a calculated curve with negative
and greater-than-one output, so clamping y or replacing the curve with `ease`
cannot pass. Helper tests cover repeated Lightning CSS passes, non-minified
processing, unresolved math, invalid literals and preservation boundaries.

## Authored CSS exposure

The integration audit covers CSS without Standard enabled. The shared stylesheet
pass edits only declaration values in the four timing/shorthand properties,
including vendor-prefixed declarations and keyframes. It preserves original
source positions through MagicString maps; Rsbuild composes previous loader maps.
Feature queries, selectors, strings and custom-property definitions are opaque.
The guard requires one complete math function per x argument: wrapping stray
`calc(-1) + 1` would incorrectly supply a missing calculation context. Comments
inside valid authored math remain accepted independently of Standard's narrower
numeric validator.

| Optimization path | Result |
| --- | --- |
| Vite native Lightning CSS, direct CSS and CSS Modules | Guarded before parsing |
| Vite custom generated preflights | Guarded before Vite processing and final optimization |
| Vite PostCSS imports/output with Lightning CSS minification | Guarded after PostCSS, preserving the input seen by user plugins |
| Rsbuild adapter optimization and native CSS loader/minifier | Guarded before parsing, including imported CSS, CSS Modules and PostCSS output |
| Vite native Lightning CSS entries and imports, including compiled Sass and Less | Captured-source timing repair before native minification; includes nested imports and module compositions |
| Bun native build | The audited minified and non-minified output preserves calculations |
| CLI and TeaCSS PostCSS adapter | No direct Lightning CSS call; a separately configured downstream optimizer remains its owner's responsibility |

Vite 8.3.2's
[`compileLightningCSS`](https://github.com/vitejs/vite/blob/v8.3.2/packages/vite/src/node/plugins/css.ts)
uses `bundleAsync` with its own filesystem reader for imported stylesheets.
Those reads bypass Vite plugin transforms. Lightning CSS eagerly folds the
calculation before its [AST visitors](https://lightningcss.dev/transforms.html)
run. The folded value alone cannot distinguish a valid calculation from an
invalid literal, but the stylesheet and rule visitors retain original filenames
and rule locations.

TeaCSS captures the exact CSS returned by the native resolver, including compiled
Sass and Less. It parses that source and the same source with explicit math guards,
compares their
timing declarations, and applies only matching differences at the corresponding
source rule. A literal and calculation that fold to identical numbers remain
distinct by their declaration position. Unrelated declarations are not returned
through Lightning CSS's AST serializer. This avoids its separate serialization
failure for ordinary variable ASTs. Captured root input also proves what earlier
plugins or preprocessors produced; rereading its file would not. Evidence is
scoped to each bundle and rebuilt when files change.

The rule and declaration callbacks still make Lightning CSS serialize every node into
JavaScript, which costs about 360 ms on a 1.2 MB stylesheet. Two calls skip the repair
because there is nothing to repair: the build's final minify of the generated stylesheet,
which is already guarded and reads no imports, and the dev compile of TeaCSS's own
stylesheet while it has no `@import`, because `teacss:easing-source` guards it before
Vite compiles it. Both keep the user's visitor. Authored CSS files keep the repair in dev.

Native bundling still owns CSS Modules identities and `composes`, relative asset
URLs, conditional imports and source maps. Tests compare module CSS and JavaScript
with an unmodified native build using equivalent literal curves. Visitor
composition preserves user transforms, including deliberate timing replacements.
The per-call resolver wrapper delegates reads and resolution to Vite and returns
source text unchanged. No source files, dependency modules or global state are
patched.

The original native import regressions remain ordinary assertions, with both
minified and non-minified output required to preserve the correct curves.
`node scripts/check-authored-easing-browser.mjs` builds sixteen Vite/Rsbuild paths
and checks 21 assertions per path in Chromium, Firefox and WebKit. It samples
transforms against independently calculated Bézier values, including negative
and greater-than-one y output, identity curves and invalid literal controls.
Rsbuild also has a real-build fixture for a representative cloned preprocessor
rule in both plugin orders, including imported children. Every path and engine
runs even when an earlier assertion fails. The report is
`.cache/browser-checks/authored-easing-report.json`; any failed assertion makes
the command exit nonzero. It is part of `bun run check:browser`.

The final browser run on 2026-10-19 passed all 336 authored assertions in each
engine: Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6. All sixteen build
paths passed 21/21 each, including direct and imported Sass and Less with
minification on and off. Existing Standard and Official suites also passed;
the known Firefox step-count discrepancies remain separately reported observations.

## Native Sass and Less boundary (2026-10-19)

Real compiler regressions use Sass 1.105.2 and Less 4.9.1 with Vite 8.3.2
and Lightning CSS 1.33.0. Sass interpolation and Less escaped strings emit
`cubic-bezier(calc(-1),-2,calc(-1),3)` as compiled CSS. The expected optimized
curve is `cubic-bezier(0,-2,0,3)`. Before correction, native parsing folded the
calculated coordinates to literal `-1`. All three browsers then fell back to
`ease`. The failing direct/import and minified/unminified regressions remain
ordinary assertions; out-of-range literal controls must remain invalid.

The missing boundary is available in Lightning CSS's JavaScript wrapper. Its
visitor factory is invoked as `options.visitor(context)` before the native parse.
A normal function receives that call's options as `this`, including Vite's final
resolver. TeaCSS wraps this resolver only for the current call, captures the CSS
returned by each read and returns it unchanged. This supplies compiled-source
evidence for roots and imports without recompilation, source edits or a switch
of transformer. Direct `transform()` calls expose their input bytes at the same
factory boundary.

AST repair still requires a matching rule location and complete timing-declaration
sequence. Invalid literals, unrestricted y coordinates and authoritative user
visitor replacements retain their behavior. User factories receive the original
native options and dependency context. Their hooks, Sass custom functions and
importers run once. Concurrent bundles have independent source evidence.

The native source text and maps remain untouched. Tests compare complete source
maps with unmodified native builds, including Unicode, compressed Sass output
and later-rule positions. Real builds compare CSS Module names, JavaScript exports
and asset URLs against equivalent literal curves at the same original filenames.
Sass dependency tracking and changed compiler output are checked across rebuilds.
The separate Less postprocessor was removed after the same six Less regressions
passed through the shared boundary without it; worker selection stays host-owned.
Sass, Less and the test source-map decoder are development dependencies only.

The factory receiver is verified implementation behavior of Lightning CSS 1.33.0,
not a documented cross-version API guarantee. The Vite adapter requires this
source boundary and reports an explicit compatibility error if it disappears,
instead of emitting incorrect Sass output. Boundary tests exercise that failure
as well as genuine compiler errors. No module export interception or dependency
patch is needed.

References: [Lightning CSS's Node wrapper](https://github.com/parcel-bundler/lightningcss/blob/v1.33.0/node/index.js),
[Vite's CSS pipeline](https://github.com/vitejs/vite/blob/v8.3.2/packages/vite/src/node/plugins/css.ts),
[Vite preprocessing options](https://vite.dev/config/shared-options#css-preprocessoroptions),
and [Sass JavaScript options](https://sass-lang.com/documentation/js-api/interfaces/options/).

## Remaining limits

The browser differences above remain unresolved upstream. Literal in-range
counts and x coordinates avoid these particular interoperability gaps; valid
calculated syntax is not rejected to conceal missing browser support.

The preset-oriented validator still does not implement general pending-token
substitution, for example `cubic-bezier(0,var(--remaining-points))` when the
variable supplies three arguments. Use `cubic-bezier(var(--points))` with all
four arguments, or a variable containing the whole easing. Comments within math
expressions also remain subject to the shared numeric parser's narrower grammar.
These are TeaCSS parser limitations, not claims that those CSS forms are invalid;
resolving them requires a separate shared token/substitution parser change.
