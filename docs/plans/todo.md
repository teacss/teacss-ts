# TODO — fix review findings

## PR A — @apply build-path correctness
- [ ] rsbuild: collapse to one `api.transform`; entry detection = `test` regex +
      `/(^|[\s;}])@teacss\b/`; reset memoized generator when entry processed.
  - Acceptance: non-entry `.css` containing `@teacss` in a comment still gets its
    `@apply` inlined; after a config edit, the next non-entry transform uses fresh
    config; entry generation unchanged; `apply:false`/`{test}` still work.
  - Verify: `bun test packages-integrations/rsbuild`
- [ ] directives `apply.ts`: honor `throwOnMissing` (throw naming unresolved
      tokens + file; strip directive when false — never leave raw `@apply`).
  - Acceptance: `@apply typo:x` throws by default; with `throwOnMissing:false` the
    directive is removed (not shipped raw); valid `@apply` unchanged.
  - Verify: `bun test packages-integrations/directives`
- [ ] Checkpoint + PR A

## PR B — inspector correctness + perf + security
- [ ] Extract alignment: strip `SKIP_COMMENT_RE` before `applyExtractors`.
- [ ] Normalize module id (strip `?v=`) before `moduleTokens.set`; `set` even when
      empty; evict on `server.watcher.on("unlink")`.
- [ ] Remove dead `@teacss/runtime` dep from inspector/package.json.
- [ ] `/overview` cache keyed on `ctx.tokens.size` + moduleTokens version; bump
      version in `transform`; invalidate on `ctx.onInvalidate`.
- [ ] Security: loopback `Host` check (403 on non-loopback); `/repl?token=` >50k → 413.
  - Acceptance: skip-comment tokens excluded from `/overview`; `?v=` ids resolve in
    `/module`; deleted file leaves the sidebar; second `/overview` is cache-served;
    non-loopback Host → 403; oversized token → 413.
  - Verify: `bun test packages-integrations/inspector`
- [ ] Checkpoint + PR B

## PR C — docs + minor polish
- [ ] rsbuild README: `transformCss` + `apply` option.
- [ ] vite/cli README: `@apply`-in-`.css` behavior, always-on, documented asymmetry.
- [ ] Client: case-insensitive category filter; byte-accurate size; rename `shorten`.
  - Verify: `bun run lint`; inspector client typecheck + build.
- [ ] Checkpoint + PR C

## Cleanup
- [ ] Remove docs/plans/ after all merged.
