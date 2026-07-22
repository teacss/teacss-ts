# @teacss/addon

Experimental source-scanning primitives for TeaCSS, implemented as a native
Node.js addon with Rust and napi-rs.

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
- `npm/` contains the manifests and documentation for the four binary-only
  platform packages.
- `scripts/move-artifacts.mjs` validates built artifacts and copies each one to
  the package that declares it.

The napi-rs build generates `index.js`, `index.d.ts`, and a host `.node`
binary. The loader and types belong to the root package; the binary is copied
to its matching platform package. All are build outputs rather than source
files.

## Release status

`@teacss/addon` is published as a thin loader with optional packages for:

- macOS arm64 and x64;
- Windows x64 with the MSVC ABI;
- Linux x64 with glibc 2.17 or newer.

The release workflow builds those targets on matching runners, aggregates all
four artifacts, verifies their tarballs, and publishes platform packages before
the loader. The package remains experimental and Core does not select it
automatically.

On Apple Silicon macOS, repository maintainers can build the complete addon
release set locally from the workspace root:

```bash
bun run build:addon-release
```

The command rejects stale or incomplete output, verifies each binary format and
the Linux glibc floor, stages the four `.node` files under `npm/`, and keeps only
the generated root loader and types needed for publication. See the repository
maintenance guide for the pinned cross-compilation prerequisites.
