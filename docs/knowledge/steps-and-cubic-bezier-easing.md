# Steps and cubic Bézier easing

TeaCSS validates easing syntax independently of browser support and preserves
easing semantics through optimization. This audit extends the [single-stop linear investigation](linear-easing-single-stop.md).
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
discrepancies per mode, and WebKit has 1,904. The full `bun run check:browser`
gate also passes theme, spacing and Official checks in all three engines.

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
so build adapters can process generated CSS more than once. No adapter-specific
optimizer wrapper or dependency patch is required.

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

## Remaining limits

The upstream Lightning CSS defect still affects unrelated authored CSS outside
Standard's generated declarations. The browser differences above also remain
unresolved upstream. Choose literal in-range counts and x coordinates when
authoring CSS that needs current interoperability without Standard's output guard.

The preset-oriented validator still does not implement general pending-token
substitution, for example `cubic-bezier(0,var(--remaining-points))` when the
variable supplies three arguments. Use `cubic-bezier(var(--points))` with all
four arguments, or a variable containing the whole easing. Comments within math
expressions also remain subject to the shared numeric parser's narrower grammar.
These are TeaCSS parser limitations, not claims that those CSS forms are invalid;
resolving them requires a separate shared token/substitution parser change.
