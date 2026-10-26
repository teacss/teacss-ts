# Single-stop linear easing

TeaCSS accepts `linear(0)` and emits it unchanged. This existing behavior follows
the CSS Easing editor's draft; it does not promise support in a browser. For
constant zero output in the browser versions below, author `linear(0,0)`.
Do not substitute the `linear` keyword: it produces ordinary 0→1 progress.

## Why the sources disagree

The [current editor's draft](https://drafts.csswg.org/css-easing-2/#the-linear-easing-function)
permits one or more comma-separated arguments. Each argument defines one control
point, or two when it has two percentages. Its [output algorithm](https://drafts.csswg.org/css-easing-2/#linear-easing-function-output)
explicitly handles one point by returning that point's output for every input.
Thus `linear(0)` is constant zero and `linear(0.5)` is constant one-half.
The source inspected on 2026-10-18 is pinned at
[CSSWG revision b5d5a3c](https://github.com/w3c/csswg-drafts/blob/b5d5a3c04df0be5902065e191661ae64fc42f87b/css-easing-2/Overview.bs).

The [latest published Working Draft, 29 August 2024](https://www.w3.org/TR/2024/WD-css-easing-2-20240829/#linear-easing-function-parsing),
instead rejects fewer than two comma-separated arguments during parsing. This
also rejects `linear(0 0% 100%)`, even though it would define two points.
The [WPT syntax test at revision 5bb08dc](https://github.com/web-platform-tests/wpt/blob/5bb08dca9ed25abae0ef0544f58eb43fd0a4606f/css/css-easing/linear-timing-functions-syntax.html)
still expects rejection of both forms. The observed implementations agree with
that published draft and WPT, rather than the newer editor's draft.

## Browser observations

Measured on 2026-10-18 using the repository's Playwright 1.63.0 browsers:

| Engine | Version | `linear(0)` | `linear(0 0% 100%)` | `linear(0,0)` |
| --- | --- | --- | --- | --- |
| Chromium | 153.0.8010.12 | Rejected | Rejected | Constant zero |
| Firefox | 155.0 | Rejected | Rejected | Constant zero |
| WebKit | 26.6 | Rejected | Rejected | Constant zero |

Both `CSS.supports` properties (`animation-timing-function` and
`transition-timing-function`) report false for the single-argument forms.
Assigning them through CSSOM preserves a preceding valid declaration; without
one, generated rules leave the initial `ease` value. Web Animations rejects the
same easing with `TypeError`.

At 0%, 25%, 50% and 100% progress, `linear(0,0)` returns zero and
`linear(0.5,0.5)` returns one-half. Both `linear` and `linear(0,1)` return
0, 0.25, 0.5 and 1. These controls distinguish constant easing from identity
easing and rule out lack of general `linear()` support.

## Maintained contract and coverage

Keep validation independent of installed browser capabilities. Accept complete
single-stop values, including a percentage pair, and preserve authored output.
Reject empty functions, missing comma-separated arguments, percentage-only stops
and dimensioned output numbers. There is no automatic duplication of stops or
fallback insertion. This documents existing behavior; it introduces no migration.

Helper tests protect the grammar boundary. Direct Standard assertions protect
exact animation and transition CSS, the two-stop alternatives, and unmatched
malformed tokens. The existing `regressions-browser.ts` fixture compares generated
and native declarations in raw/minified and layered/unlayered CSS, samples actual
animation output, and checks consistency with feature detection. If a browser
adds single-stop support, the fixture requires the draft's constant semantics
instead of freezing today's rejection as a requirement. Supported two-stop
controls and malformed values have unconditional expectations.

Run `node scripts/check-browser.mjs`. Engine versions, assertion counts and
per-value observations are retained in `.cache/browser-checks/regressions-report.json`.
The same fixture runs in `bun run check:browser`; `bun run verify` covers the
unit and generator assertions without requiring installed browsers.
