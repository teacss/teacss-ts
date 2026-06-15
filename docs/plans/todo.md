# Todo · Remaining Hardening (post-v08.1)

Plan: [`plan.md`](plan.md). Check off as each slice lands (test green + `tsc` clean + own commit).

## Phase 1 — cheap coverage

- [x] **1.1 postcss filesystem scan** — `packages/postcss/src/postcss.test.ts`
  - Acceptance: a fixture temp dir with a source file (e.g. `index.html` using `bg:red-06`) + a CSS with `@teacss;`; run `teacss({ cwd })` so the plugin scans the filesystem glob (not just `content.inline`) and injects that file's utilities.
  - Verify: `bun test packages/postcss` green; `tsc` clean.

- [x] **1.2 vite build-mode** — `packages/vite/src/vite.test.ts`
  - Acceptance: with `command: "build"`, `load(entry)` returns the build placeholder; calling `generateBundle` with a fake asset containing the placeholder replaces it with generated CSS (after a `transform` scanned a utility).
  - Verify: `bun test packages/vite` green; `tsc` clean.

- [x] **1.3 astro inject-plugin hooks** — `packages/astro/src/astro.test.ts`
  - Acceptance: drive the `teacss:astro` plugin's `resolveId`/`load` (via the api context) — `load(INJECT_ID)` returns the injected import(s); `injectEntry: false` yields no injection.
  - Verify: `bun test packages/astro` green; `tsc` clean.

### Checkpoint A
- [ ] `bun test` green; postcss/vite/astro new cases pass; `tsc` clean.

## Phase 2 — integration coverage

- [x] **2.1 preset-icons bg-mode + options** — `packages/preset-icons/src/preset-icons.test.ts`
  - Acceptance: a non-`currentColor` SVG resolves in **bg mode** (`background-image`/`background`); a `scale`/`prefix` option is honored (e.g. custom `prefix`). Offline (inline collection).
  - Verify: `bun test packages/preset-icons` green; `tsc` clean.

- [x] **2.2 framework-config discovery** — `packages/language-server/tests/framework-config.test.ts`
  - **Resolved:** discovery is **not** broken — the earlier "broken" probe was a test-env artifact (this repo's root `teacss.config.ts` is found via unconfig's upward search, masking the fixture's `vite.config`). Isolated, `sourcePluginFactory` correctly extracts the embedded `teacss({ theme… })` options (rewriting the import to a capturing stub, so `@teacss/vite` need not even resolve). Added a committed-fixture regression test proving extraction works. No code change needed.

### Checkpoint B
- [ ] `bun test` green; preset-icons bg-mode + framework discovery pass; `tsc` clean.

## Phase 3 — harder / external

- [x] **3.1 vscode extension client coverage** — `packages/vscode/src/extension.test.ts`
  - Acceptance: unit-test `extension.ts` wiring by mocking the `vscode` module — `activate` registers the `teacss.reload`/`teacss.restart` commands, creates the status bar/output channel, and starts the client against the bundled `server.mjs` path. Keep the existing bundled-server protocol smoke as the integration check.
  - Verify: `bun test packages/vscode` green; `tsc` clean.

- [x] **3.2 Cloudflare Pages write-up** — docs only
  - Acceptance: record in `docs/operations/maintaining.md` that `docs:build` is green locally and the Cloudflare red-X is a dashboard build-config issue (not code); suggest committing the build command (wrangler/pages file or GH Action) so it's reviewable. No code fix.
  - Verify: link/section reads correctly.

### Checkpoint C — Complete
- [ ] `bun run build` then `bun test` green, 0 fail, gate intact.
- [ ] `bunx tsc -p tsconfig.json --noEmit` clean.
- [ ] All reachable paths above covered; Cloudflare finding documented.
