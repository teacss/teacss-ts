# Catalogs

Primers for the shared third-party dependencies declared in the root `package.json` `catalog`. One focused file per package, documenting what it is and how TeaCSS uses it.

## Rules

- Add one Markdown file per cataloged package, named after the package (lowercase kebab-case).
- Keep notes concise and usage-oriented; link upstream docs rather than copying them.
- Update this index when adding or removing a catalog file.

## Index

- [cac](cac.md): tiny CLI argument parser used by the CLI entrypoints.
- [chokidar](chokidar.md): filesystem watcher backing CLI watch mode.
- [colorette](colorette.md): terminal color formatting.
- [consola](consola.md): structured console logging.
- [css-tree](css-tree.md): CSS parser/AST used for analysis and transformation.
- [fzf](fzf.md): fuzzy matching for autocomplete/search.
- [iconify](iconify.md): icon data source behind `preset-icons`.
- [lru-cache](lru-cache.md): bounded caching for generation hot paths.
- [magic-string](magic-string.md): source-preserving string edits with sourcemaps.
- [ofetch](ofetch.md): fetch wrapper for remote resource loading.
- [pathe](pathe.md): cross-platform path utilities.
- [postcss](postcss.md): CSS toolchain used by the PostCSS integration layer.
- [remapping](remapping.md): sourcemap composition across transforms.
- [unconfig](unconfig.md): universal config loading used by config resolution.
