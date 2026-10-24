// ESM implementation, loaded lazily by the dual-format public entry.

import type { Stats } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, relative, resolve } from "node:path";
import process from "node:process";
import { entryDiscoveryFiles, getConfigSourcesFromError, ROLE_DIRECTIVES } from "@teacss/config";
import { createAcceptedConfigLoader, probeSourceDeclarations, type SourceDeclarationState, scanSourceFiles, sourceDeclarationIntentsOf, sourceDeclarationStateOf } from "@teacss/config/internal/source-scan";
import type { GenerateResult, TeacssGenerator } from "@teacss/core";
import { createGenerator } from "@teacss/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
import { defaultFilesystemGlobs } from "@teacss/runtime";
import { writeBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import type { AtRule, Result, Root } from "postcss";
import postcss from "postcss";
import { isDynamicPattern } from "tinyglobby";
import { parseApply } from "./apply";
import { parseScreen } from "./screen";
import { parseTheme } from "./theme";
import type { TeacssPostcssPluginOptions } from "./types";

enableNodeCompileCache();

const DEFAULT_GENERATED_IGNORE = ["**/dist/**", "**/build/**", "**/storybook-static/**"];
const MAX_CONFIG_STABILITY_ATTEMPTS = 5;

function stripQueryAndHash(id: string): string {
  return id.replace(/[?#].*$/, "");
}

async function existingDirectory(target: string): Promise<string> {
  let current = target;
  while (true) {
    try {
      if ((await stat(current)).isDirectory()) return current;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT" && code !== "ENOTDIR") throw error;
    }

    const parent = dirname(current);
    if (parent === current) return current;
    current = parent;
  }
}

async function resolveDirectoryDependency(cwd: string, pattern: string, literal = false): Promise<{ dir: string; glob: string } | undefined> {
  if (pattern.startsWith("!")) return;
  const absolute = resolve(cwd, pattern);
  let staticPattern = pattern;
  if (!literal) {
    while (isDynamicPattern(staticPattern)) staticPattern = dirname(staticPattern);
  }
  let dir = resolve(cwd, staticPattern);
  if (literal || staticPattern === pattern) dir = dirname(dir);
  dir = await existingDirectory(dir);
  return { dir, glob: relative(dir, absolute).replaceAll("\\", "/") };
}

function fileSignature({ mtimeMs, ctimeMs, size, ino }: Stats) {
  return `${mtimeMs}:${ctimeMs}:${size}:${ino}`;
}

async function readChangedFile(file: string, previousSignature: string | undefined): Promise<{ content: string; signature: string } | null | undefined> {
  try {
    const signature = fileSignature(await stat(file));
    if (signature === previousSignature) return null;
    const content = await readFile(file, "utf8");
    return { content, signature };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

function replaceRuleWithCss(rule: AtRule, generatedCss: string): void {
  const css = postcss.parse(generatedCss);
  css.walkDecls((declaration) => {
    declaration.source = rule.source;
  });
  rule.replaceWith(css);
}

// Entry configuration directives are consumed from the entry file by the
// config loader; when the entry itself flows through PostCSS they must not
// survive into the output (mirrors the splice semantics of other adapters).
const ENTRY_STATEMENT_DIRECTIVES = new Set(["presets", "source", "shortcut", "safelist", ...ROLE_DIRECTIVES]);

function removeEntryDirectives(root: Root): void {
  root.walkAtRules((rule) => {
    if (rule.parent !== root) return;
    if (ENTRY_STATEMENT_DIRECTIVES.has(rule.name) ? rule.nodes === undefined : rule.name === "custom") rule.remove();
  });
}

function replaceTeacssAtRules(root: Root, generation: GenerateResult, directiveName: string): void {
  const emittedLayers = new Set<string>();
  root.walkAtRules(directiveName, (rule) => {
    if (!rule.params) {
      const layers = generation.layers.filter((layer) => !emittedLayers.has(layer));
      replaceRuleWithCss(rule, generation.getLayers(layers) || "");
      for (const layer of layers) emittedLayers.add(layer);
      return;
    }

    const excludeLayers: string[] = [];
    const includeLayers: string[] = [];

    for (const layer of rule.params.split(",")) {
      const name = layer.trim();
      if (!name) continue;

      if (name.startsWith("!")) {
        if (name.slice(1)) {
          excludeLayers.push(name.slice(1));
        }
      } else {
        includeLayers.push(name);
      }
    }

    if (excludeLayers.length > 0 && includeLayers.length > 0) {
      console.warn(`Warning: Mixing normal and negated layer names in "@${directiveName} ${rule.params}" is not recommended.`);
    }

    let layers: string[] = [];
    if (includeLayers.length > 0) {
      const included = includeLayers.includes("all") ? generation.layers : includeLayers;
      layers = included.filter((layer, index) => generation.layers.includes(layer) && included.indexOf(layer) === index && !emittedLayers.has(layer));
    } else if (excludeLayers.length > 0) {
      layers = generation.layers.filter((layer) => !excludeLayers.includes(layer) && !emittedLayers.has(layer));
    }

    replaceRuleWithCss(rule, generation.getLayers(layers) || "");
    for (const layer of layers) emittedLayers.add(layer);
  });
}

async function materializeFonts(root: Root, result: Result, cwd: string): Promise<void> {
  if (!result.opts.to) return;
  const outputFile = resolve(cwd, result.opts.to);
  const declarations: Promise<void>[] = [];
  root.walkDecls((declaration) => {
    if (!declaration.value.includes(";teacss=v1-")) return;
    declarations.push(
      writeBundledAssets(declaration.value, outputFile).then((value) => {
        declaration.value = value;
      }),
    );
  });
  await Promise.all(declarations);
}

export function createPlugin(options: TeacssPostcssPluginOptions) {
  const { cwd = process.cwd(), configOrPath } = options;
  const configTarget = typeof configOrPath === "string" ? resolve(cwd, configOrPath) : cwd;
  const hasInlineConfig = Boolean(configOrPath && typeof configOrPath === "object");
  const hasExplicitEntry = typeof configOrPath === "string" && extname(configTarget).toLowerCase() === ".css";
  const inlineOptionContent = (options.content ?? []).map((content, idx) => {
    if (typeof content === "string") return content;
    const extension = content.extension.replace(/^\./, "") || "html";
    return { code: content.raw, id: `__postcss_content_${idx}.${extension}` };
  });

  const directiveMap = {
    apply: "apply",
    screen: "screen",
    teacss: "teacss",
    ...options.directiveMap,
  };

  const loadConfig = createAcceptedConfigLoader();
  let config: ReturnType<typeof loadConfig> | undefined;

  const getConfig = () => {
    config ??= loadConfig(cwd, configOrPath).catch((error) => {
      config = undefined;
      throw error;
    });
    return config;
  };

  const getConfigSourceFiles = (activeSources: string[]) => {
    const files = new Set(activeSources);
    if (hasInlineConfig) return files;
    if (hasExplicitEntry) files.add(configTarget);
    else {
      for (const file of entryDiscoveryFiles) files.add(join(configTarget, file));
    }
    return files;
  };

  const getConfigSignature = async (activeSources: string[]) => {
    if (hasInlineConfig) return "";

    return (
      await Promise.all(
        Array.from(getConfigSourceFiles(activeSources))
          .sort()
          .map(async (file) => {
            try {
              return `${file}:${fileSignature(await stat(file))}`;
            } catch (error) {
              if ((error as NodeJS.ErrnoException).code === "ENOENT") return `${file}:missing`;
              throw error;
            }
          }),
      )
    ).join("|");
  };

  // Keep the generator and its scan caches in one config-generation snapshot.
  // A superseded async reload resolves to the latest snapshot instead of
  // publishing stale config with a newer file signature.
  interface GeneratorState {
    generator: TeacssGenerator;
    signature: string;
    declarations: SourceDeclarationState | undefined;
    sources: string[];
    entryDir: string;
    fileMap: Map<string, string>;
    fileClassMap: Map<string, Set<string>>;
    scanRequestVersion: number;
  }

  let generatorState: GeneratorState | undefined;
  let configRequestVersion = 0;
  let pendingConfig: { signature: string; promise: Promise<GeneratorState> } | undefined;

  async function getGeneratorState(): Promise<GeneratorState> {
    const observed = await probeSourceDeclarations(generatorState?.declarations);
    const signature = `${await getConfigSignature(generatorState?.sources ?? [])}|${observed.signature}`;
    if (generatorState?.signature === signature) return generatorState;
    if (pendingConfig?.signature === signature) return pendingConfig.promise;

    const version = ++configRequestVersion;
    const forceReload = Boolean(generatorState || pendingConfig || config);
    let task!: Promise<GeneratorState>;
    task = (async () => {
      let expectedSignature = signature;
      let previousDeclarations = observed;
      let mustReload = forceReload;
      let stableResolved: Awaited<ReturnType<typeof loadConfig>> | undefined;
      let next: GeneratorState | undefined;

      for (let attempt = 0; attempt < MAX_CONFIG_STABILITY_ATTEMPTS; attempt++) {
        const resolved = mustReload ? await loadConfig(cwd, configOrPath) : await getConfig();
        const state = sourceDeclarationStateOf(resolved);
        const baseline = await probeSourceDeclarations(state, true, previousDeclarations);
        const resolvedSignature = `${await getConfigSignature(resolved.sources)}|${baseline.signature}`;

        if (resolvedSignature === expectedSignature) {
          const generator = await createGenerator(resolved.config, { engine: "auto" });
          const current = await probeSourceDeclarations(state);
          const currentSignature = `${await getConfigSignature(resolved.sources)}|${current.signature}`;
          if (currentSignature !== resolvedSignature) {
            previousDeclarations = current;
            expectedSignature = currentSignature;
            mustReload = true;
            continue;
          }
          stableResolved = resolved;
          next = {
            generator,
            declarations: state,
            signature: resolvedSignature,
            sources: resolved.sources,
            entryDir: resolved.sources[0] ? dirname(resolved.sources[0]) : cwd,
            fileMap: new Map(),
            fileClassMap: new Map(),
            scanRequestVersion: 0,
          };
          break;
        }

        // The loader may have observed an older source snapshot than the stat
        // above, or resolved a different preset graph. Retry with the graph we
        // just discovered instead of caching old config under its new signature.
        expectedSignature = resolvedSignature;
        mustReload = true;
      }

      if (!stableResolved || !next) {
        throw new Error(`TeaCSS config did not stabilize after ${MAX_CONFIG_STABILITY_ATTEMPTS} load attempts`);
      }

      if (configRequestVersion === version) {
        config = Promise.resolve(stableResolved);
        generatorState = next;
        loadConfig.accept(stableResolved);
        return next;
      }

      const latest = pendingConfig?.promise;
      if (latest && latest !== task) return await latest;
      return generatorState ?? next;
    })();
    pendingConfig = { signature, promise: task };

    try {
      return await task;
    } finally {
      if (pendingConfig?.promise === task) pendingConfig = undefined;
    }
  }

  const directiveNames = new Set(Object.values(directiveMap));

  return async function plugin(root: Root, result: Result) {
    const from = stripQueryAndHash(result.opts.from ?? "") || join(cwd, "__teacss_postcss_input.css");

    let isTarget = false;
    let isScanTarget = false;

    root.walk((node) => {
      if (node.type === "atrule") {
        if (node.name === directiveMap.teacss) {
          isTarget = true;
          isScanTarget = true;
          return false;
        }
        // Entry directives strayed into an @import'ed file are config input
        // that must not reach the output — treat the file as a target so the
        // strip below runs even without @apply/@screen content.
        if (directiveNames.has(node.name) || ENTRY_STATEMENT_DIRECTIVES.has(node.name) || node.name === "custom") isTarget = true;
      } else if (!isTarget && node.type === "decl" && (hasThemeFn(node.value) || hasIconFn(node.value))) {
        isTarget = true;
      }
    });

    if (!isTarget) {
      await materializeFonts(root, result, cwd);
      return;
    }

    const dependencyFiles = new Set<string>();
    const dependencyDirectories = new Set<string>();
    const addDependency = (file: string) => {
      const normalized = normalize(file);
      if (dependencyFiles.has(normalized)) return;
      dependencyFiles.add(normalized);
      result.messages.push({
        type: "dependency",
        plugin: directiveMap.teacss,
        file: normalized,
        parent: from,
      });
    };
    const addDirectoryDependency = async (base: string, pattern: string, literal = false) => {
      const dependency = await resolveDirectoryDependency(base, pattern, literal);
      if (!dependency) return;
      const key = `${dependency.dir}\0${dependency.glob}`;
      if (dependencyDirectories.has(key)) return;
      dependencyDirectories.add(key);
      result.messages.push({
        type: "dir-dependency",
        plugin: directiveMap.teacss,
        ...dependency,
        parent: from,
      });
    };

    let state: GeneratorState;
    try {
      state = await getGeneratorState();
    } catch (error) {
      for (const file of getConfigSourcesFromError(error)) {
        addDependency(file);
        await addDirectoryDependency(cwd, file, true);
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`TeaCSS config not found: ${message}`);
    }
    const { generator } = state;
    for (const file of getConfigSourceFiles(state.sources)) addDependency(file);
    for (const snapshot of sourceDeclarationIntentsOf(state.declarations)) {
      for (const pattern of snapshot.patterns) await addDirectoryDependency(snapshot.base, pattern);
    }

    await parseApply(root, generator, directiveMap.apply, from);
    await parseTheme(root, generator);
    await parseScreen(root, generator, directiveMap.screen);
    removeEntryDirectives(root);

    if (!isScanTarget) {
      await materializeFonts(root, result, cwd);
      if (result.opts.from) addDependency(from);
      return;
    }

    // Keep concurrent entry scans isolated. Only the newest request may
    // publish its private snapshot back to the shared incremental cache.
    const scanRequestVersion = ++state.scanRequestVersion;
    const fileMap = new Map(state.fileMap);
    const fileClassMap = new Map(state.fileClassMap);
    const configuredGlobs = generator.config.content?.filesystem;
    const globs = configuredGlobs ?? defaultFilesystemGlobs;
    const scanCwd = configuredGlobs === undefined ? cwd : state.entryDir;
    for (const pattern of globs) {
      await addDirectoryDependency(scanCwd, pattern);
    }
    const needCheckNodeModules = globs.some((i) => i.includes("node_modules"));
    const ignore = [...(needCheckNodeModules ? [] : ["**/node_modules/**"]), ...(configuredGlobs === undefined ? DEFAULT_GENERATED_IGNORE : [])];
    const plainContent = [...inlineOptionContent, ...(generator.config.content?.inline ?? [])];

    const entries = await scanSourceFiles(globs, {
      cwd: scanCwd,
      ignore,
      expandDirectories: false,
    });

    const activeFiles = new Set(entries);
    for (const file of fileMap.keys()) {
      if (!activeFiles.has(file)) fileMap.delete(file);
    }
    for (const file of fileClassMap.keys()) {
      if (!activeFiles.has(file)) fileClassMap.delete(file);
    }

    const classes = new Set<string>();
    const inlineMatches = await Promise.all(
      plainContent.map(async (c, idx) => {
        if (typeof c === "function") c = await c();
        if (typeof c === "string") c = { code: c };
        return generator.applyExtractors(c.code, c.id ?? `__plain_content_${idx}__`, new Set<string>());
      }),
    );
    for (const matched of inlineMatches) {
      for (const candidate of matched) classes.add(candidate);
    }

    const BATCH_SIZE = 500;
    const scanFile = async (file: string) => {
      addDependency(file);

      const source = await readChangedFile(file, fileMap.get(file));
      if (source === undefined) {
        fileMap.delete(file);
        fileClassMap.delete(file);
        return;
      }
      if (source === null) return;

      // Only the tokens are needed here; the single generate below drops the ones that match nothing.
      fileClassMap.set(file, await generator.applyExtractors(source.content, file, new Set<string>()));
      fileMap.set(file, source.signature);
    };

    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      await Promise.all(entries.slice(i, i + BATCH_SIZE).map(scanFile));
    }

    for (const file of [...fileClassMap.keys()].sort()) {
      const set = fileClassMap.get(file)!;
      for (const candidate of set) classes.add(candidate);
    }
    const generation = await generator.generate(classes);
    if (state.scanRequestVersion === scanRequestVersion) {
      state.fileMap = fileMap;
      state.fileClassMap = fileClassMap;
    }
    replaceTeacssAtRules(root, generation, directiveMap.teacss);
    await materializeFonts(root, result, cwd);
  };
}
