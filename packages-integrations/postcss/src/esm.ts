// ESM-entry, lazy loaded the actual the plugin entry.

import type { Stats } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import process from "node:process";
import { createRecoveryConfigLoader } from "@teacss/config";
import type { TeacssGenerator } from "@teacss/core";
import { createGenerator } from "@teacss/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
import { defaultFilesystemGlobs } from "@teacss/runtime";
import type { Result, Root } from "postcss";
import postcss from "postcss";
import { glob } from "tinyglobby";
import { parseApply } from "./apply";
import { parseScreen } from "./screen";
import { parseTheme } from "./theme";
import type { TeacssPostcssPluginOptions } from "./types";

const DEFAULT_GENERATED_IGNORE = ["**/dist/**", "**/build/**", "**/storybook-static/**"];

function fileSignature({ mtimeMs, ctimeMs, size, ino }: Stats) {
  return `${mtimeMs}:${ctimeMs}:${size}:${ino}`;
}

async function readScannedFile(file: string): Promise<{ content: string; signature: string } | undefined> {
  try {
    const signature = fileSignature(await stat(file));
    const content = await readFile(file, "utf8");
    return { content, signature };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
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

  const loadConfig = createRecoveryConfigLoader();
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
      files.add(join(configTarget, "package.json"));
      files.add(join(configTarget, "index.css"));
      files.add(join(configTarget, "src", "index.css"));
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
    sources: string[];
    fileMap: Map<string, string>;
    fileClassMap: Map<string, Set<string>>;
  }

  let generatorState: GeneratorState | undefined;
  let configRequestVersion = 0;
  let pendingConfig: { signature: string; promise: Promise<GeneratorState> } | undefined;

  async function getGeneratorState(): Promise<GeneratorState> {
    const signature = await getConfigSignature(generatorState?.sources ?? []);
    if (generatorState?.signature === signature) return generatorState;
    if (pendingConfig?.signature === signature) return pendingConfig.promise;

    const version = ++configRequestVersion;
    const forceReload = Boolean(generatorState || pendingConfig || config);
    let task!: Promise<GeneratorState>;
    task = (async () => {
      const resolved = forceReload ? await loadConfig(cwd, configOrPath) : await getConfig();
      const generator = await createGenerator(resolved.config);
      // The loaded graph may differ from the graph used to decide that a reload
      // was needed (for example, a preset switched from dependency A to B).
      // Publish the snapshot with a signature of its own resolved sources so the
      // next unchanged build does not perform a redundant second reload.
      const resolvedSignature = await getConfigSignature(resolved.sources);
      const next: GeneratorState = {
        generator,
        signature: resolvedSignature,
        sources: resolved.sources,
        fileMap: new Map(),
        fileClassMap: new Map(),
      };

      if (configRequestVersion === version) {
        config = Promise.resolve(resolved);
        generatorState = next;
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
    const from = result.opts.from?.split("?")[0] || join(cwd, "__teacss_postcss_input.css");

    const source = root.toString();
    const mayContainDirective = [...directiveNames].some((name) => source.includes(`@${name}`));
    const mayContainFunction = hasThemeFn(source) || hasIconFn(source);
    let isTarget = false;
    let isScanTarget = false;

    if (mayContainDirective) {
      root.walkAtRules((rule) => {
        if (rule.name === directiveMap.teacss) isScanTarget = true;
        if (directiveNames.has(rule.name)) isTarget = true;
      });
    }

    if (!isTarget && mayContainFunction) {
      root.walkDecls((decl) => {
        if (hasThemeFn(decl.value) || hasIconFn(decl.value)) {
          isTarget = true;
          return false;
        }
      });
    }

    if (!isTarget) return;

    let state: GeneratorState;
    try {
      state = await getGeneratorState();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`TeaCSS config not found: ${message}`);
    }
    const { generator, fileMap, fileClassMap } = state;
    const dependencyFiles = new Set<string>();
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
    for (const file of getConfigSourceFiles(state.sources)) addDependency(file);

    const configuredGlobs = generator.config.content?.filesystem;
    const globs = configuredGlobs ?? defaultFilesystemGlobs;
    const needCheckNodeModules = globs.some((i) => i.includes("node_modules"));
    const ignore = [...(needCheckNodeModules ? [] : ["**/node_modules/**"]), ...(configuredGlobs === undefined ? DEFAULT_GENERATED_IGNORE : [])];
    const plainContent = [...inlineOptionContent, ...(generator.config.content?.inline ?? [])];

    const entries = await glob(isScanTarget ? globs : [from], {
      cwd,
      absolute: true,
      ignore,
      expandDirectories: false,
    });

    if (isScanTarget) {
      const activeFiles = new Set(entries);
      for (const file of fileMap.keys()) {
        if (!activeFiles.has(file)) fileMap.delete(file);
      }
      for (const file of fileClassMap.keys()) {
        if (!activeFiles.has(file)) fileClassMap.delete(file);
      }
    }

    await parseApply(root, generator, directiveMap.apply);
    await parseTheme(root, generator);
    await parseScreen(root, generator, directiveMap.screen);

    const classes = new Set<string>();
    const inlineMatches = await Promise.all(
      plainContent.map(async (c, idx) => {
        if (typeof c === "function") c = await c();
        if (typeof c === "string") c = { code: c };
        return (await generator.generate(c.code, { id: c.id ?? `__plain_content_${idx}__`, preflights: false, safelist: false })).matched;
      }),
    );
    for (const matched of inlineMatches) {
      for (const candidate of matched) classes.add(candidate);
    }

    let promises: Promise<void>[] = [];

    const BATCH_SIZE = 500;

    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      const batch = entries.slice(i, i + BATCH_SIZE);
      promises.push(
        ...batch.map(async (file) => {
          addDependency(file);

          const source = await readScannedFile(file);
          if (!source) {
            fileMap.delete(file);
            fileClassMap.delete(file);
            return;
          }
          if (fileMap.get(file) === source.signature) return;

          const { matched } = await generator.generate(source.content, {
            id: file,
            preflights: false,
            safelist: false,
          });

          fileClassMap.set(file, matched);
          fileMap.set(file, source.signature);
        }),
      );
      await Promise.all(promises);
      promises = [];
    }

    for (const file of [...fileClassMap.keys()].sort()) {
      const set = fileClassMap.get(file)!;
      for (const candidate of set) classes.add(candidate);
    }
    const c = await generator.generate(classes);
    classes.clear();
    const excludes: string[] = [];
    root.walkAtRules(directiveMap.teacss, (rule) => {
      const source = rule.source;
      if (rule.params) {
        const excludeLayers = [];
        const includeLayers = [];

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
          console.warn(`Warning: Mixing normal and negated layer names in "@${directiveMap.teacss} ${rule.params}" is not recommended.`);
        }

        let result = "";

        if (includeLayers.length > 0) {
          result = includeLayers
            .map((i) => (i === "all" ? c.getLayers() : c.getLayer(i)) || "")
            .filter(Boolean)
            .join("\n");
          excludes.push(...includeLayers);
        } else if (excludeLayers.length > 0) {
          result = c.getLayers(undefined, excludeLayers) || "";
          excludes.push(...excludeLayers);
        }

        const css = postcss.parse(result);
        css.walkDecls((declaration) => {
          declaration.source = source;
        });
        rule.replaceWith(css);
      } else {
        const css = postcss.parse(c.getLayers(undefined, excludes) || "");
        css.walkDecls((declaration) => {
          declaration.source = source;
        });
        rule.replaceWith(css);
      }
    });
  };
}
