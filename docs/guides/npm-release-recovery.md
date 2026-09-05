# Recovering a Partial npm Release

Use this runbook when only some of the 21 public packages reach npm. Work from
the exact clean commit that produced the release. Published versions are
immutable: never overwrite, unpublish, or rebuild the same version from
different contents.

The private `@teacss/vscode` package is not part of this inventory, and its
Marketplace release does not start unless the full Nx npm publish succeeds.

## 1. Record and resolve the failure

Save the publish output, first failing package, `git rev-parse HEAD`,
`git status --short`, and:

```sh
npm whoami --registry=https://registry.npmjs.org/
```

Resolve authentication, two-factor, ownership, network, or registry failures
before continuing. Do not bump versions or rerun `bun run release`.

## 2. Inventory npm

Run from zsh or bash:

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

Repeat once to allow for propagation. Only an explicit `E404` means missing;
stop on every other lookup error. For each published package, record:

```sh
npm view "@teacss/core@0.4.7" name version dist.integrity dist.tarball --json \
  --registry=https://registry.npmjs.org/
```

Substitute each package name. Unexpected contents require a new patch release.

## 3. Re-establish the release gate

```sh
bun install --frozen-lockfile
bun run prepare:release
bun run verify
```

Stop if any command fails or the tracked worktree becomes dirty.

## 4. Publish only missing packages

Nx rejects a subset of a fixed release group. Publish missing workspaces
individually with Bun, one tier at a time:

| Tier | Packages                                                                                                                                                             |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | `@teacss/classes`, `@teacss/core`                                                                                                                                    |
| 1    | `@teacss/autocomplete`, `@teacss/config`, `@teacss/inspector`, `@teacss/preset-articles`, `@teacss/preset-icons`, `@teacss/preset-shortcuts`, `@teacss/rule-helpers` |
| 2    | `@teacss/preset-standard`, `@teacss/runtime`                                                                                                                         |
| 3    | `@teacss/directives`, `@teacss/language-service`                                                                                                                     |
| 4    | `@teacss/bun`, `@teacss/cli`, `@teacss/language-server`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/vite`                                                        |
| 5    | `@teacss/astro`                                                                                                                                                      |
| 6    | `teacss`                                                                                                                                                             |

Use the package's workspace directory. For example:

```sh
bun publish \
  --cwd packages-engine/runtime \
  --registry=https://registry.npmjs.org/ \
  --tag=latest \
  --access=public \
  --dry-run
```

Confirm name, version, files, access, registry, and rewritten workspace
dependencies. Remove only `--dry-run` to publish. Recheck the exact npm
version before advancing. If it appeared meanwhile, inventory again; never
use `--tolerate-republish`.

## 5. Validate the release

Run the inventory again; `missing_packages` must be empty. For all 21
packages, verify the exact version and `latest` tag:

```sh
npm view "@teacss/core@0.4.7" version --registry=https://registry.npmjs.org/
npm view "@teacss/core" dist-tags.latest --registry=https://registry.npmjs.org/
```

If a verified tarball only lacks the tag:

```sh
npm dist-tag add "@teacss/core@0.4.7" latest \
  --registry=https://registry.npmjs.org/
```

In a clean directory outside the repository, install `teacss`, one adapter,
and its host tool. Build a small consumer and verify generated CSS plus one
`cn` or `recipe` result.

Then preview and publish the VS Code extension unless its version already
exists:

```sh
bun run release:vscode --dry-run
bun run release:vscode
```

Create and push the annotated release tag only after npm, Marketplace, and the
consumer smoke test pass:

```sh
git tag -a v0.4.7 -m "TeaCSS 0.4.7"
git push origin v0.4.7
```

## Wrong tarball

Do not overwrite or unpublish it. Prepare a new patch version for the complete
fixed release group, rerun the normal gates, publish it, and deprecate the
defective version only after reviewing the message and affected consumers.
