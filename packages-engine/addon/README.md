# @teacss/addon

Experimental source-scanning primitives for TeaCSS, implemented with Rust and
napi-rs and distributed as native Node.js addons with a WASI fallback.

The package mirrors TeaCSS's vocabulary-neutral default extraction behavior:
colon utilities, suffix conditions, grouped declarations, arbitrary values,
and arbitrary selectors remain intact. It does not decide whether a candidate
matches a configured preset.

```js
const { Scanner, extractCandidates } = require("@teacss/addon");

extractCandidates('{p:4;m:2}@hover');
// ['p:4@hover', 'm:2@hover']

const scanner = new Scanner();
scanner.updateSources([{ id: "app.tsx", content: 'class="p:4 m:2"' }]);
scanner.getAllCandidates();
```

`Scanner` tracks candidates by source and returns only global additions and
removals from each update, so changing one source does not require rebuilding
the entire candidate index.

Inputs to the addon must be well-formed UTF-16. Malformed JavaScript strings throw
instead of being normalized, which prevents distinct source IDs from silently
colliding at the N-API boundary.

## Package structure

- `src/lib.rs` owns the napi-rs types, validation, and JavaScript exports.
- `src/extractor.rs` and `src/source_index.rs` contain the N-API-independent
  extraction and indexing engine.
- `tests/` contains the binding and engine contract tests while keeping the
  Rust implementation private.
- `npm/` contains the manifests and documentation for nine optional platform
  packages: eight native packages and one WASI package.
- `scripts/move-artifacts.mjs` copies each release output to the platform
  package that declares it.

The release build generates `index.js`, `index.d.ts`, and `browser.js` for the
root package. Each native package receives one `.node` binary. The WASI package
receives `teacss-addon.wasm32-wasi.wasm`, `teacss-addon.wasi.cjs`,
`teacss-addon.wasi-browser.js`, `wasi-worker.mjs`, and
`wasi-worker-browser.mjs`. These are build outputs rather than source files.

## Release status

`@teacss/addon` is published as a thin loader with optional packages for:

- macOS arm64 and x64;
- Windows x64 with the MSVC ABI;
- FreeBSD x64;
- Linux arm64 and x64 with glibc 2.17 or newer;
- Linux arm64 and x64 with musl;
- WASI (`wasm32-wasip1-threads`).

The loader prefers the matching native package and can fall back to the
universally installable `@teacss/addon-wasm32-wasi` package in Node when no
native binding loads. Release tests force that path with
`NAPI_RS_FORCE_WASI=error`. Browser-named WASI files are
included in the published package, but browser runtime support is not yet part
of the verified release contract.

The release workflow aggregates and verifies all nine platform packages. Its
target-environment jobs provide the native runtime gate, and its WASI job tests
the forced Node fallback before the platform packages and loader are published.
The package remains experimental and Core does not select it automatically.

On Apple Silicon macOS, repository maintainers can build the complete addon
release set locally from the workspace root:

```bash
bun run build:addon-release
```

The command rejects stale or incomplete output, verifies every declared format
and the Linux glibc floor, stages eight `.node` binaries plus the WASI files
under `npm/`, and verifies all nine tarballs. It can run the macOS arm64 native
smoke and forced Node WASI smoke locally; cross-built native binaries still rely
on the target-environment CI runtime gate. See the repository maintenance guide
for the pinned cross-compilation prerequisites.
