# Recovering a Partial npm Release

The Nx fixed release group contains 20 public npm packages. A network,
authentication, permission, or registry failure can therefore leave one
version published for only part of the group. `@teacss/vscode` is private and
is not part of the npm inventory. The root release does not start its VS Code
Marketplace step unless the complete Nx npm publish command succeeds.

Use this runbook only from the exact clean commit that produced the release.
Published npm versions are immutable: never try to overwrite a package,
unpublish part of the release, or reuse the same version with different
contents.

## 1. Stop and record the failure

Do not bump versions or rerun `bun run release` immediately. Preserve:

- the complete publish output and first failing package;
- `git rev-parse HEAD`;
- `git status --short`;
- the npm account reported by
  `npm whoami --registry=https://registry.npmjs.org/`.

Resolve authentication, two-factor authentication, scope ownership, or network
problems before continuing.

## 2. Inventory the registry

The following zsh/bash snippet separates the 21 public packages into published
and missing lists for 0.4.7:

```sh
release_version=0.4.7
release_registry=https://registry.npmjs.org/
release_packages=(
  @teacss/astro
  @teacss/autocomplete
  @teacss/bun
  @teacss/classes
  @teacss/cli
  @teacss/config
  @teacss/core
  @teacss/directives
  @teacss/inspector
  @teacss/language-server
  @teacss/language-service
  @teacss/postcss
  @teacss/preset-articles
  @teacss/preset-icons
  @teacss/preset-shortcuts
  @teacss/preset-standard
  @teacss/rsbuild
  @teacss/rule-helpers
  @teacss/runtime
  @teacss/vite
  teacss
)
published_packages=()
missing_packages=()

for package_name in "${release_packages[@]}"; do
  registry_lookup=$(npm view "${package_name}@${release_version}" version --registry="$release_registry" 2>&1)
  registry_status=$?

  if (( registry_status == 0 )); then
    published_packages+=("$package_name")
  elif [[ "$registry_lookup" == *"E404"* ]]; then
    missing_packages+=("$package_name")
  else
    printf 'Registry lookup failed for %s:\n%s\n' "$package_name" "$registry_lookup" >&2
    exit "$registry_status"
  fi
done

printf 'Published: %s\n' "${published_packages[*]}"
printf 'Missing:   %s\n' "${missing_packages[*]}"
```

Registry propagation can lag briefly. Repeat the inventory before classifying
a package as missing. The script treats only an explicit npm `E404` response as
missing and stops on authentication, permission, network, or registry errors;
do not continue from an incomplete inventory. For every package reported as
published, record its registry metadata:

```sh
npm view "@teacss/core@0.4.7" name version dist.integrity dist.tarball --json \
  --registry=https://registry.npmjs.org/
```

Replace `@teacss/core` with each published package. Its version and tarball
must match the intended release; a package with unexpected contents requires
a new patch release, not partial recovery at the same version.

## 3. Re-establish the local gate

Return to the recorded release commit and require a clean worktree. Then run:

```sh
bun install --frozen-lockfile
bun run prepare:release
bun run verify
```

Do not continue if any command fails. Confirm the tracked release sources are
still clean after the executable-mode normalization and verification.

## 4. Order the missing packages

Nx intentionally rejects a project subset inside a fixed release group, so
`nx release publish --projects=...` cannot recover this release. Publish the
missing workspaces individually with Bun, using the same pack-and-publish
implementation selected by the normal Nx release.

Process only missing packages, one at a time, in the following dependency
tiers. Finish an earlier tier before starting the next:

| Tier | Package | Workspace directory |
| --- | --- | --- |
| 0 | `@teacss/classes` | `packages-engine/classes` |
| 0 | `@teacss/core` | `packages-engine/core` |
| 1 | `@teacss/autocomplete` | `packages-engine/autocomplete` |
| 1 | `@teacss/config` | `packages-engine/config` |
| 1 | `@teacss/inspector` | `packages-integrations/inspector` |
| 1 | `@teacss/preset-articles` | `packages-presets/preset-articles` |
| 1 | `@teacss/preset-icons` | `packages-presets/preset-icons` |
| 1 | `@teacss/preset-shortcuts` | `packages-presets/preset-shortcuts` |
| 1 | `@teacss/rule-helpers` | `packages-engine/rule-helpers` |
| 2 | `@teacss/preset-standard` | `packages-presets/preset-standard` |
| 2 | `@teacss/runtime` | `packages-engine/runtime` |
| 3 | `@teacss/directives` | `packages-integrations/directives` |
| 3 | `@teacss/language-service` | `packages-integrations/language-service` |
| 4 | `@teacss/bun` | `packages-integrations/bun` |
| 4 | `@teacss/cli` | `packages-integrations/cli` |
| 4 | `@teacss/language-server` | `packages-integrations/language-server` |
| 4 | `@teacss/postcss` | `packages-integrations/postcss` |
| 4 | `@teacss/rsbuild` | `packages-integrations/rsbuild` |
| 4 | `@teacss/vite` | `packages-integrations/vite` |
| 5 | `@teacss/astro` | `packages-integrations/astro` |
| 6 | `teacss` | `packages-integrations/teacss` |

## 5. Dry-run and publish each missing package

For each missing package, run a dry-run from the repository root with the
directory from the table. For example:

```sh
bun publish \
  --cwd packages-engine/runtime \
  --registry=https://registry.npmjs.org/ \
  --tag=latest \
  --access=public \
  --dry-run
```

Confirm the exact package name and version, expected files, public access, and
registry. The repository packaging gate separately verifies that each
`workspace:*` dependency becomes 0.4.7 in the packed manifest.

After that package's dry-run and registry inventory pass, publish it by
removing only `--dry-run`:

```sh
bun publish \
  --cwd packages-engine/runtime \
  --registry=https://registry.npmjs.org/ \
  --tag=latest \
  --access=public
```

Recheck the exact version on npm before advancing to the next package. If the
version appeared between inventory and publish, stop and inventory again; do
not add `--tolerate-republish`.

Do not use the root `bun run release` command for recovery because it targets
the complete fixed release group.

## 6. Validate all 20 packages

Run the inventory again; `missing_packages` must be empty. For every package,
verify both the exact version and `latest` tag:

```sh
npm view "@teacss/core@0.4.7" version --registry=https://registry.npmjs.org/
npm view "@teacss/core" dist-tags.latest --registry=https://registry.npmjs.org/
```

If the tarball is correct but only the tag is missing, repair the tag for that
verified package:

```sh
npm dist-tag add "@teacss/core@0.4.7" latest \
  --registry=https://registry.npmjs.org/
```

Finally, create a clean temporary consumer outside the repository, install
`teacss@0.4.7` plus one explicit adapter and its host tool—for example
`@teacss/vite@0.4.7` and `vite`—then import representative root and integration
exports and run its production build. Verify at least one generated utility
and one runtime `cn`/`recipe` result.

If the root release stopped during npm publishing, preview and publish the VS
Code extension after all 20 packages and the consumer smoke test pass:

```sh
bun run release:vscode --dry-run
bun run release:vscode
```

Marketplace versions are immutable. If `yiqilaitech.teacss` already contains
the release version, do not publish it again.

Create and push the annotated release tag only after the npm packages, VS Code
extension, and consumer smoke test pass:

```sh
git tag -a v0.4.7 -m "TeaCSS 0.4.7"
git push origin v0.4.7
```

## If the published tarball is wrong

Do not overwrite or unpublish it. Because TeaCSS uses fixed workspace
versioning, prepare 0.4.7 for the complete public release group, repeat the
normal verification and dry-run gates, and publish the patch. Deprecate the
defective package version only after reviewing the message and affected
consumers.
