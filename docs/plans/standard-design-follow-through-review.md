# Independent review

Reviewed against `164944d9` on 2026-10-19, before final acceptance.

The independent reviewer accepted the conditional spinner design over a second
presentation attribute: immediate busy semantics and existing busy markup are
preserved. The request identity, timer cancellation, unmount abort, stable label
and copied-source browser fixture received focused review. Primary-900 and valid
easing semantics remain intact; the test changes preserve coverage while
replacing only intentionally changed defaults.

One actionable finding: the compact example's ordinary action hardcoded outline
under layered surfaces. The implementation must condition outline/neutral on the
root surface and verify both appearances before acceptance. This was fixed; the three-engine
sections gate verifies its fill, border and compact height in both surface styles.

The sheet audit covers the existing horizontal LTR/RTL motion mapping. This task
does not claim new vertical-writing-mode motion support.

The comment review removed one redundant migration-summary comment from the
baseline test. Its initial suggestion to split the existing migration set was
rejected: the set already names each intended exception and has focused tests.
The reviewer withdrew that flag on reinspection. No assertions or baseline
fixtures were removed by the comment pass.

Full acceptance found four verification-boundary issues. The scene comparator
now canonicalizes only React-generated IDs while checking target relationships,
duplicates and unresolved references. It compares live option selection instead
of SSR attribute spelling. Three positive cases failed before the fix; all old
negative tests remain, with new wrong-reference and stale-selected-attribute
negatives. The focused suite has 34 passing tests, and the actual button scenes
pass in Chromium, Firefox and WebKit.

Firefox 155 on macOS does not expose `:active` while Space is held on a focused
native button. The same behavior occurs without TeaCSS and with native
appearance; key release still clicks. A repeated probe observed 96/96 inactive
samples across 32 palettes, including a 500ms wait. The matrix therefore probes
native capability, always checks keyboard activation, and checks pressed color
where the native state exists. Pointer active colors and emitted active selectors
remain unconditional regressions. This is not invalid CSS or a reason to change
valid easing semantics.

The workbench breakpoint test previously set its outer width to 759/760px.
Material borders reduce those content widths to 757/758px, so both correctly
remain stacked. The corrected test targets and measures content width at the
same 759/760px boundary. It retains the single control tree, reading order and
240px inspector assertions; all three engines reproduce the expected boundary.
Changing the actual CSS threshold to either 759 or 761px still fails the test.

Acceptance also exposed two execution-order problems: a development page load
overlapped rebuilt package output, and a 5s disk-cache stress test exceeded its
budget while the browser sweep was active. The unchanged cache test passed in
2.15s when run directly. Final acceptance separates builds/full verification from
development browser sweeps; neither runtime-error assertions nor timeouts were
relaxed. Failed attempts remain in local logs and are not acceptance evidence.

The section sweep read code immediately after selecting a scenario, before
Storybook committed its args. It now waits for the workbench scene attribute to
match the selection before reading code or checking controls. The complete
loading-source assertion remains unchanged and includes the actual code on
failure; this synchronizes the test with rendered state, without retrying a
failed assertion or accepting a previous scene.

One Chromium contextual click timed out while scrolling into view during
concurrent browser sweeps. The unchanged full contextual gate passed when run
alone in all three engines. Final interaction gates run serially; no forced
click, timeout increase or failed-assertion retry was introduced.
