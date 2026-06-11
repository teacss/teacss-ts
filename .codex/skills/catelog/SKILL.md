---
name: catelog
description: "Install shared npm/Bun packages for this TeaCSS workspace and document them. Use when the user asks Codex to install, add, catalog, or document a shared package/dependency: install it from the directory containing the relevant package.json, then create or update docs/knowledge/catalogs/<package>.md with concise usage notes for the package."
---

# Catelog

## Workflow

1. Identify the relevant `package.json` directory.
   - Use the current package directory when the request is package-local.
   - Use the repository root when the package should be shared through the workspace catalog.
2. Install the package from that directory.
   - Prefer the repo package manager, normally `bun add <package>`.
   - For root shared catalog dependencies, update the root `package.json` catalog consistently with existing entries when needed.
3. Create or update `docs/knowledge/catalogs/<package>.md`.
   - Use the npm package name as the subject.
   - For scoped packages, use a filesystem-safe filename such as `scope-name.md`.
4. Keep the catalog document concise and practical.
5. Verify the install changed the expected `package.json` / lockfile and that the catalog document exists.

## Catalog Document Shape

Use this structure unless the package needs something different:

```md
# package-name

## Purpose

One or two sentences describing why TeaCSS uses this package.

## Install

The package is installed from `<package-json-directory>`.

## Usage Notes

- Important APIs or commands used by this repo.
- Any package-specific caveats.

## Links

- npm: https://www.npmjs.com/package/package-name
```

## Guardrails

- Do not add dependencies speculatively.
- Do not install from a random subdirectory; install from the directory that owns the relevant `package.json`.
- Keep package-local dependencies local unless the user asked for a shared workspace dependency.
- Do not overwrite an existing catalog document without preserving useful existing notes.
- If package docs require current details, look them up from primary sources such as npm or official docs.
