# Recovering a Partial npm Release

Use this runbook when only some of the 20 public packages reach npm. Work from
the exact clean commit recorded by the release command. Published versions are
immutable: never overwrite, unpublish, or rebuild the same version from
different contents.

The main `bun run release` command rejects any already published target version,
including during a dry run. Do not rerun it to recover a partial release. The
private `@teacss/vscode` package is not part of the npm inventory; Marketplace
upload starts only after every npm artifact uploads successfully.

## 1. Preserve the release snapshot and resolve the failure

Save the publish output, first failing package, and the complete artifact
directory printed by the command:

```txt
.cache/releases/<version>-<commit>-<unique>/
```

Its `release.json` records the commit, version, Bun and Node versions, registry,
tag, access, and SHA-512 integrity of each npm tarball and the VSIX. The saved
`bun.lock` and browser report also have recorded SHA-512 integrity. The npm packages
are listed in dependency order. These are the actual upload files, packed after
both `bun run verify` and `bun run check:browser` passed. The record describes
intended uploads; it does not claim that every upload succeeded.

Copy this ignored directory to durable storage before cleaning the checkout.
Record `git rev-parse HEAD`, `git status --short`, and:

```sh
npm whoami --registry=https://registry.npmjs.org/
```

Resolve authentication, two-factor, ownership, network, or registry failures
before continuing. Do not bump versions during recovery.

## 2. Check the saved artifact integrity

Set the path to the preserved directory. Do not substitute a new build:

```sh
export TEACSS_RELEASE_DIR=/absolute/path/to/the/saved/release-directory
node --input-type=module <<'JS'
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const directory = process.env.TEACSS_RELEASE_DIR;
const record = JSON.parse(readFileSync(join(directory, 'release.json'), 'utf8'));
for (const artifact of [...record.packages, record.vscode, record.lockfile, record.browser]) {
  const bytes = readFileSync(join(directory, artifact.file));
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  if (integrity !== artifact.integrity) throw new Error(`Changed artifact: ${artifact.file}`);
}
console.log({ commit: record.commit, version: record.version, packageManager: record.packageManager, nodeVersion: record.nodeVersion });
console.log(record.packages.map(({ name, file }) => `${name}\t${file}`).join('\n'));
JS
```

Ensure HEAD equals the recorded commit, `git status --short` is empty, and
`bun --version` matches the recorded package manager. If the original artifacts
are unavailable, stop and prepare a new patch release instead of reconstructing
files for an already partially published version.

## 3. Inventory npm

Run from zsh or bash. This release uses the following version and packages;
check them against the saved record:

```sh
release_version=0.9.0-alpha.5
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
  @teacss/preset-icons
  @teacss/preset-official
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
npm view "@teacss/core@0.9.0-alpha.5" name version dist.integrity dist.tarball --json \
  --registry=https://registry.npmjs.org/
```

Substitute each package name and compare `dist.integrity` to `release.json`.
Unexpected contents require a new patch release.

## 4. Publish only missing saved tarballs

Follow the package order in `release.json`, skipping verified published
packages. Use the exact saved tarball, with the recorded registry, tag and access:

```sh
bun publish "$TEACSS_RELEASE_DIR/teacss-core-0.9.0-alpha.5.tgz" \
  --registry=https://registry.npmjs.org/ \
  --tag=latest \
  --access=public \
  --dry-run
```

Confirm name, version, files, access, registry, and rewritten workspace
dependencies. Remove only `--dry-run` to publish. Recheck the exact npm
version and integrity before advancing. If it appeared meanwhile, inventory
again; never use `--tolerate-republish`.

## 5. Validate the release and upload the saved VSIX

Run the inventory again; `missing_packages` must be empty. For all 20
packages, verify the exact version, `dist.integrity`, and `latest` tag:

```sh
npm view "@teacss/core@0.9.0-alpha.5" version dist.integrity --json --registry=https://registry.npmjs.org/
npm view "@teacss/core" dist-tags.latest --registry=https://registry.npmjs.org/
```

If a verified tarball only lacks the tag:

```sh
npm dist-tag add "@teacss/core@0.9.0-alpha.5" latest \
  --registry=https://registry.npmjs.org/
```

In a clean directory outside the repository, install `teacss`, one adapter,
its host tool, and `@teacss/classes`. Build a small consumer and verify generated
CSS plus one `cn` or `recipe` result.

Check whether the Marketplace version already exists. If missing, upload the
saved VSIX instead of rebuilding the extension:

```sh
node packages-integrations/vscode/node_modules/@vscode/vsce/vsce publish \
  --packagePath "$TEACSS_RELEASE_DIR/teacss.vsix"
```

Create and push the annotated release tag only after npm, Marketplace, and the
consumer smoke test pass:

```sh
git tag -a v0.9.0-alpha.5 -m "TeaCSS 0.9.0-alpha.5"
git push origin v0.9.0-alpha.5
```

## Wrong tarball

Do not overwrite or unpublish it. Prepare a new patch version for the complete
fixed release group, rerun the normal gates, publish it, and deprecate the
defective version only after reviewing the message and affected consumers.
