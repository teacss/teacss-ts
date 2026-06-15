# Plan · Remaining Hardening (post-v08.1)

Builds on [v08.1 full test coverage](../specs/v08.1-full-test-coverage.md). The real bugs are fixed (`@screen`, `icon()`, jiti standalone, cli `@iconify`, framework targetModules). What remains is **deeper coverage of paths the per-package gate doesn't reach**, one **integration verification**, and one **non-code finding**. Tasks in [`todo.md`](todo.md).

## Overview

Each package has ≥1 test (the gate), but several real code paths are still unexercised. This plan closes them, ordered cheap→hard, each a vertical slice with its own commit.

## Findings already established

- **Cloudflare Pages red-X is NOT a code issue.** `bun run docs:build` passes locally (storybook builds clean, exit 0). The failure is in the Cloudflare dashboard build config (build command / env / node version) — not fixable from the repo. → documented, flagged for dashboard owner; no code task.

## Architecture decisions

- These are independent test slices (plus one possible small fix in framework-config discovery) — order by cost and risk, keep `bun test` green per task.
- `cli`/`vscode`/standalone-server style **build-or-skip** continues for any test that targets a built artifact.
- No new runtime deps; offline fixtures (inline collections, temp dirs, `content.inline`).

## Phases

- **Phase 1 — cheap coverage**: postcss filesystem scan, vite build-mode, astro inject-plugin hooks.
- **Phase 2 — integration**: preset-icons bg-mode + options; framework-config discovery e2e (verify + fix if broken).
- **Phase 3 — harder / external**: vscode `extension.ts` client coverage; Cloudflare write-up.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Framework-config e2e can't resolve `@teacss/vite` from a temp dir | Med | Put the fixture where `@teacss/vite` is symlinked (e.g. under `packages/astro`, which deps it) or add it as a devDep of the test's package |
| `vscode/extension.ts` imports `vscode` (no host in tests) | Med | Unit-test pure logic by mocking the `vscode` module (a local stub), assert client wiring; keep the bundled-server smoke as the integration check |
| vite build-mode test needs Rollup `generateBundle` semantics | Low | Call the hook directly with a fake bundle object containing the placeholder; assert replacement |
| preset-icons node/CDN loaders need network or installed sets | Low | Cover offline behavior only (bg-mode via non-currentColor svg, `scale`/`prefix` options); leave network paths out (documented) |

## Open questions

- Is full framework-config discovery (config embedded in `vite.config`) a supported, documented feature, or best-effort? (Phase 2.2 will state what it verifies.)
- Should the Cloudflare build be moved into a committed config (e.g. a `wrangler`/pages file or a GH Action) so it's reproducible/code-reviewable? (Out of scope here; raise with dashboard owner.)
