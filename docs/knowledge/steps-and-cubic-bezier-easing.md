# Steps and cubic Bézier easing

TeaCSS validates easing syntax independently of browser support and preserves the
authored declaration. This audit extends the [single-stop linear investigation](linear-easing-single-stop.md).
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
The emitted CSS keeps the authored spelling and comments. The shared substitution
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

The final full verification passed: 12,552 tests across 454 files. The complete
four-mode easing probe ran in all three engines: Chromium had 1,736 passing
assertions; Firefox had 1,720 plus the two reported count discrepancies per mode;
WebKit had four failures among 1,744 assertions, all from the optimizer defect
below (two properties in each optimized mode). Theme and spacing browser checks
passed in all three engines. The browser command intentionally remains red.

## Remaining limits

The browser gate currently fails on an optimizer defect: Lightning CSS 1.33.0
rewrites `cubic-bezier(calc(-1),0,calc(2),1)` to
`cubic-bezier(-1,0,2,1)`. WebKit accepts the original and rejects the optimized
form, falling back to `ease`. The generated-versus-native assertion remains a
failure for optimized output; it is not included among the tolerated browser
observations. A minimal reproduction is:

```js
import { transform } from "lightningcss";
console.log(transform({
  filename: "easing.css",
  code: Buffer.from(".a{animation-timing-function:cubic-bezier(calc(-1),0,calc(2),1)}"),
  minify: true,
}).code.toString());
```

The browser differences above also remain unresolved upstream. No browser shim or
fallback rewrite is emitted. Choose literal in-range values for current
interoperability.

The preset-oriented validator still does not implement general pending-token
substitution, for example `cubic-bezier(0,var(--remaining-points))` when the
variable supplies three arguments. Use `cubic-bezier(var(--points))` with all
four arguments, or a variable containing the whole easing. Comments within math
expressions also remain subject to the shared numeric parser's narrower grammar.
These are TeaCSS parser limitations, not claims that those CSS forms are invalid;
resolving them requires a separate shared token/substitution parser change.
