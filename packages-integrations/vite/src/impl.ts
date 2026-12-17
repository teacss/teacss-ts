import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, posix, resolve } from "node:path";
import process from "node:process";
import remapping, { type EncodedSourceMap } from "@jridgewell/remapping";
import { entryDiscoveryFiles } from "@teacss/config";
import { sourceDeclarationMemberPaths, sourceDeclarationStateOf } from "@teacss/config/internal/source-scan";
import type { UserConfigDefaults } from "@teacss/core";
import { CSS_PLACEHOLDER } from "@teacss/core";
import { prepareEasingCss, prepareEasingStylesheet } from "@teacss/directives/internal/easing";
import { applyTransformerPipeline, createContext, getModuleOutput } from "@teacss/runtime";
import { type BundledAsset, bundledAssetName, collectBundledAssets, rewriteBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import type { Targets } from "lightningcss";
import MagicString from "magic-string";
import { type LightningCSSOptions, normalizePath, type Plugin, preprocessCSS, type ResolvedConfig, transformWithEsbuild, type ViteDevServer, type UserConfig as ViteUserConfig } from "vite";
import { createLazyDirectivesTransformer } from "./lazy-directives";
import { createDeclarationWatcher } from "./source-watcher";
import type { TeacssVitePluginAPI, TeacssVitePluginConfig } from "./types";

/** The ids users may import to inject the generated stylesheet. */
const ENTRY_IDS = new Set(["virtual:teacss.css"]);

/**
 * A build-time marker the finalized generated CSS replaces in `generateBundle`. A rule, because
 * lightningcss keeps a legal comment only at the top of a stylesheet and warns about an unknown
 * at-rule, and another stylesheet can precede this one in the chunk's CSS.
 */
const BUILD_PLACEHOLDER = `#${CSS_PLACEHOLDER.slice(1)}{--${CSS_PLACEHOLDER.slice(1)}:0}`;
const BUILD_PLACEHOLDER_RE = new RegExp(`#${CSS_PLACEHOLDER.slice(1)}\\s*\\{\\s*--${CSS_PLACEHOLDER.slice(1)}:\\s*0;?\\s*\\}`, "g");

/**
 * The marker for a build whose `cssMinify` is esbuild: Vite minifies with `legalComments: "none"`,
 * which drops the comment, while an unknown at-rule passes esbuild untouched.
 */
const MINIFIED_PLACEHOLDER = `${CSS_PLACEHOLDER};`;

/** Either placeholder inside a JavaScript string literal, where a line break or a tab can be an escape sequence. */
const PLACEHOLDER_IN_JS_RE = (() => {
  const name = CSS_PLACEHOLDER.slice(1);
  const space = "(?:\\s|\\\\[nrt])*";
  return new RegExp(`#${name}${space}\\{${space}--${name}${space}:${space}0${space};?${space}\\}|${CSS_PLACEHOLDER};`, "g");
})();

/** Queries the resolved entry keeps, because they change what an import of it returns. */
const ENTRY_QUERY_RE = /[?&](?:direct|inline|raw|url|transform-only)(?:&|$)/;
const URL_QUERY_RE = /[?&]url(?:&|$)/;
const RAW_QUERY_RE = /[?&]raw(?:&|$)/;

/** Collapse the initial module crawl and bursty source transforms into one CSS update. */
const ENTRY_INVALIDATION_DEBOUNCE_MS = 20;

/** Sent by the transformed virtual stylesheet after its HMR context exists. */
const ENTRY_READY_EVENT = "teacss:css-ready";

function replaceAssetPath(value: string, previousFileName: string, nextFileName: string): string {
  const index = value.lastIndexOf(previousFileName);
  if (index < 0 || index + previousFileName.length !== value.length) return value;
  if (index > 0 && value[index - 1] !== "/") return value;
  return `${value.slice(0, index)}${nextFileName}`;
}

function replaceManifestReference(source: string, previousFileName: string, nextFileName: string): string {
  let manifest: unknown;
  try {
    manifest = JSON.parse(source);
  } catch {
    return source;
  }

  let changed = false;
  const visit = (value: unknown): unknown => {
    if (typeof value === "string") {
      const next = replaceAssetPath(value, previousFileName, nextFileName);
      changed ||= next !== value;
      return next;
    }
    if (Array.isArray(value)) return value.map(visit);
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        (value as Record<string, unknown>)[key] = visit(child);
      }
    }
    return value;
  };

  visit(manifest);
  return changed ? JSON.stringify(manifest, undefined, 2) : source;
}

/** The URL Vite's HTML plugin links an emitted asset by, built the way its unexported `toOutputFilePathInHtml` builds it. */
function htmlAssetUrl(config: ResolvedConfig, htmlFileName: string, fileName: string): string {
  const { base, build, experimental } = config;
  const rendered = experimental.renderBuiltUrl?.(fileName, { hostId: htmlFileName, hostType: "html", ssr: !!build.ssr, type: "asset" });
  if (typeof rendered === "string" && rendered) return rendered;
  const relativeBase = base === "./" || base === "";
  if (((typeof rendered === "object" ? rendered.relative : undefined) ?? relativeBase) && !build.ssr) {
    return `${relativeBase ? posix.join(posix.relative(htmlFileName, "").slice(0, -2), "./") : base}${fileName}`;
  }
  return `${decodeURI(base)}${fileName}`;
}

function encodeURIPath(url: string): string {
  if (url.startsWith("data:")) return url;
  const path = url.replace(/[?#].*$/, "");
  return `${encodeURI(path)}${url.slice(path.length)}`;
}

/** The URL Vite's CSS plugin writes for an emitted asset, built the way its unexported `toOutputFilePathInCss` builds it. */
function cssAssetUrl(config: ResolvedConfig, cssAssetName: string, cssFileName: string, fileName: string): string {
  const { base, build, experimental } = config;
  const rendered = experimental.renderBuiltUrl?.(fileName, { hostId: cssAssetName, hostType: "css", ssr: !!build.ssr, type: "asset" });
  if (typeof rendered === "object" && rendered.runtime) throw new Error(`{ runtime: "${rendered.runtime}" } is not supported for assets in css files: ${fileName}`);
  if (typeof rendered === "string" && rendered) return encodeURIPath(rendered);
  const relativeBase = base === "./" || base === "";
  if (((typeof rendered === "object" ? rendered.relative : undefined) ?? relativeBase) && !build.ssr) {
    const relativePath = posix.relative(posix.dirname(cssFileName), fileName);
    return encodeURIPath(relativePath[0] === "." ? relativePath : `./${relativePath}`);
  }
  return encodeURIPath(`${decodeURI(base)}${fileName}`);
}

function replaceHtmlReference(source: string, previousUrl: string, nextUrl: string): string {
  return source.replace(/(<link\b[^>]*?\shref=)(["'])(.*?)\2/gi, (link, prefix: string, quote: string, href: string) => (href === previousUrl ? `${prefix}${quote}${nextUrl}${quote}` : link));
}

function findArrayEnd(source: string, start: number): number {
  let depth = 0;
  let quote = "";
  for (let index = start; index < source.length; index++) {
    const character = source[index];
    if (quote) {
      if (character === "\\") {
        index++;
      } else if (character === quote) {
        quote = "";
      }
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
    } else if (character === "[") {
      depth++;
    } else if (character === "]" && --depth === 0) {
      return index;
    }
  }
  return -1;
}

// Vite injects this exact wrapper after rendering; matching both sides keeps
// user-owned objects with the same internal name out of the rewrite.
const VITE_MAP_DEPS_PREFIX = "const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=";
const VITE_MAP_DEPS_SUFFIX = ")))=>i.map(i=>d[i]);";
const VITE_MAP_DEPS_CALL = "__vite__mapDeps([";

function findJavaScriptCode(source: string, pattern: string, start = 0): number {
  for (let index = start; index < source.length; index++) {
    const character = source[index];
    if (character === "'" || character === '"' || character === "`") {
      const quote = character;
      for (index++; index < source.length; index++) {
        if (source[index] === "\\") index++;
        else if (source[index] === quote) break;
      }
      continue;
    }
    if (character === "/" && source[index + 1] === "/") {
      const newline = source.indexOf("\n", index + 2);
      if (newline < 0) return -1;
      index = newline;
      continue;
    }
    if (character === "/" && source[index + 1] === "*") {
      const close = source.indexOf("*/", index + 2);
      if (close < 0) return -1;
      index = close + 1;
      continue;
    }
    if (source.startsWith(pattern, index)) return index;
  }
  return -1;
}

function replaceVitePreloadReference(code: string, previousFileName: string, nextFileName: string): string {
  const helperStart = findJavaScriptCode(code, VITE_MAP_DEPS_PREFIX);
  if (helperStart < 0) return code;
  const arrayStart = helperStart + VITE_MAP_DEPS_PREFIX.length;
  if (code[arrayStart] !== "[") return code;
  const arrayEnd = findArrayEnd(code, arrayStart);
  if (arrayEnd < 0 || !code.startsWith(VITE_MAP_DEPS_SUFFIX, arrayEnd + 1)) return code;
  if (findJavaScriptCode(code, VITE_MAP_DEPS_CALL, arrayEnd + VITE_MAP_DEPS_SUFFIX.length + 1) < 0) return code;

  const previousLiteral = JSON.stringify(previousFileName);
  const dependencyTable = code.slice(arrayStart, arrayEnd + 1);
  const nextTable = dependencyTable.replaceAll(previousLiteral, JSON.stringify(nextFileName));
  if (nextTable === dependencyTable) return code;
  return `${code.slice(0, arrayStart)}${nextTable}${code.slice(arrayEnd + 1)}`;
}

const CSS_TARGET_BROWSERS = {
  chrome: "chrome",
  edge: "edge",
  firefox: "firefox",
  hermes: false,
  ie: "ie",
  ios: "ios_saf",
  node: false,
  opera: "opera",
  rhino: false,
  safari: "safari",
} as const satisfies Record<string, keyof Targets | false>;

const CSS_ES_TARGETS: Record<number, string[]> = {
  2015: ["chrome49", "edge13", "safari10", "ios10", "firefox44", "opera36"],
  2016: ["chrome50", "edge13", "safari10", "ios10", "firefox43", "opera37"],
  2017: ["chrome58", "edge15", "safari11", "ios11", "firefox52", "opera45"],
  2018: ["chrome63", "edge79", "safari12", "ios12", "firefox58", "opera50"],
  2019: ["chrome73", "edge79", "safari12.1", "ios12.1", "firefox64", "opera60"],
  2020: ["chrome80", "edge80", "safari14.1", "ios14.5", "firefox80", "opera67"],
  2021: ["chrome85", "edge85", "safari14.1", "ios14.5", "firefox80", "opera71"],
  2022: ["chrome94", "edge94", "safari16.4", "ios16.4", "firefox93", "opera80"],
  2023: ["chrome110", "edge110", "safari16.4", "ios16.4", "firefox146", "opera96"],
  2024: ["chrome119", "edge119", "safari17.4", "ios17.4", "firefox145", "opera105"],
  2025: ["chrome136", "edge136", "safari26.0", "ios26.0", "firefox138", "opera121"],
};

function convertCssTarget(target: ResolvedConfig["build"]["cssTarget"]): Targets {
  const targets: Targets = {};
  const entries = Array.isArray(target) ? target : target ? [target] : [];
  const browserEntries = entries.flatMap((entry) => {
    const match = /^es(6|\d{4})$/.exec(entry);
    if (!match) return entry;
    const year = match[1] === "6" ? 2015 : Number(match[1]);
    const browsers = CSS_ES_TARGETS[year];
    if (!browsers) throw new Error(`Unsupported target "${entry}"`);
    return browsers;
  });

  for (const entry of browserEntries) {
    if (entry === "esnext") continue;
    const match = /^([a-z_]+)(\d+)(?:\.(\d+))?$/i.exec(entry);
    const browser = match && CSS_TARGET_BROWSERS[match[1].toLowerCase() as keyof typeof CSS_TARGET_BROWSERS];
    if (browser === false) continue;
    if (!match || !browser) throw new Error(`Unsupported target "${entry}"`);
    const version = (Number(match[2]) << 16) | (Number(match[3] ?? 0) << 8);
    if (!targets[browser] || version < targets[browser]) targets[browser] = version;
  }

  return targets;
}

export function createTeacssPlugins<Theme extends object>(configOrPath?: TeacssVitePluginConfig<Theme> | string, defaults: UserConfigDefaults = {}): Plugin[] {
  // Pull Vite-only options off the config so they never reach the engine. When
  // no engine options remain, preserve CSS-entry discovery just like an omitted
  // config does.
  let lightningcss: boolean | LightningCSSOptions | undefined;
  let engineConfig: TeacssVitePluginConfig<Theme> | string | undefined = configOrPath;
  if (configOrPath && typeof configOrPath === "object") {
    lightningcss = configOrPath.lightningcss;
    const engineOnlyConfig = { ...configOrPath };
    delete engineOnlyConfig.lightningcss;
    delete engineOnlyConfig.mode;
    engineConfig = Object.keys(engineOnlyConfig).length ? engineOnlyConfig : undefined;
  }

  // When `config` sets `build.cssMinify`: the environments whose own `build.cssMinify` the user set.
  let userCssMinify: Set<string> | undefined;
  let declarationState: ReturnType<typeof sourceDeclarationStateOf>;
  const ctx = createContext<TeacssVitePluginConfig>(
    engineConfig as any,
    {
      envMode: process.env.NODE_ENV === "development" ? "dev" : "build",
      ...defaults,
      // Register the directives transformer so `@apply` (+ `@screen`/`theme()`/
      // `icon()`) is inlined in `.css` files. The transformer's idFilter gates it
      // to CSS and it fast-bails when none are present; build-only, never the LSP.
      transformers: [...(defaults.transformers ?? []), createLazyDirectivesTransformer()],
    },
    (result) => {
      declarationState = sourceDeclarationStateOf(result);
    },
  );

  let resolvedEntry = "/__tea.css";
  let resolvedViteConfig: ResolvedConfig | undefined;
  let isDev = false;
  let devEntryImports = true;
  let easingVisitor: LightningCSSOptions["visitor"];
  let userVisitor: LightningCSSOptions["visitor"];
  let server: ViteDevServer | undefined;
  // The server an in-place restart replaces. Vite configures the new server before it closes the old one,
  // and keeps the old one when the restart fails, so this lives until one of the two closes.
  let replaced: { server: ViteDevServer; config: ResolvedConfig | undefined; clientReady: boolean } | undefined;
  let disposeInvalidation: (() => void) | undefined;
  let entryClientReady = false;
  let removeEntryReadyListener: (() => void) | undefined;
  let removeServerCloseListener: (() => void) | undefined;
  // The runtime config list retains recovery candidates from the latest load.
  // Replace this snapshot after every reload so obsolete graph nodes cannot
  // keep triggering unrelated replays.
  let configSources = new Set<string>();
  let declarationWatcher: ReturnType<typeof createDeclarationWatcher> | undefined;
  let watchTriggerDirectory: string | undefined;
  let watchTrigger: string | undefined;
  let watchTriggerVersion = 0;

  async function startDeclarationWatcher() {
    declarationWatcher ??= createDeclarationWatcher(
      () => declarationState,
      async () => {
        if (isDev) await scheduleConfigReplay();
        else if (watchTrigger) writeFileSync(watchTrigger, String(++watchTriggerVersion));
      },
      (error) => resolvedViteConfig?.logger.error(error instanceof Error ? error.message : String(error)),
    );
    try {
      await declarationWatcher.resolved();
    } catch (error) {
      declarationWatcher.retire();
      declarationWatcher = undefined;
      throw error;
    }
  }

  async function closeDeclarationWatcher() {
    const active = declarationWatcher;
    declarationWatcher = undefined;
    await active?.close();
    if (watchTriggerDirectory) rmSync(watchTriggerDirectory, { recursive: true, force: true });
    watchTriggerDirectory = undefined;
    watchTrigger = undefined;
  }

  function addConfigWatchFiles(add: (file: string) => void) {
    const sourced = new Set(sourceDeclarationMemberPaths(declarationState).map(normalizePath));
    const files = [...configSources].filter((file) => !sourced.has(file));
    for (const file of files) add(file);
    if (watchTrigger) add(watchTrigger);
    // Vite's own addWatchFile skips a file that does not exist yet, such as a missing `@import`.
    const missing = files.filter((file) => !existsSync(file));
    if (missing.length) server?.watcher?.add(missing);
  }
  const latestTransforms = new Map<string, object>();
  const moduleSources = new Map<string, string>();
  const moduleOutputs = new Map<string, string>();
  const pendingTransforms = new Set<Promise<void>>();
  let entryInvalidationTimer: ReturnType<typeof setTimeout> | undefined;
  let entryInvalidationTask: Promise<void> | undefined;
  let entryInvalidationVersion = 0;
  let buildEntryLoaded = false;
  let finalizedBuildCss: string | undefined;
  let finalizedBuildCssHash: string | undefined;
  // Cache invalidation and browser HMR settle independently: middleware-only
  // consumers never report readiness, while a ready client still needs reload.
  let processedEntryInvalidationVersion = 0;
  let reloadedEntryInvalidationVersion = 0;
  let configReplay: Promise<void> | undefined;
  let generatedCss:
    | {
        config: object;
        promise: Promise<string>;
        tokens: string[];
      }
    | undefined;

  function clearGeneratedCss() {
    generatedCss = undefined;
  }

  function recordConfigSources(root = ctx.root) {
    const activeSources = ctx.getConfigFileList().map(normalizePath);
    const nextSources = new Set(activeSources);
    if (typeof engineConfig === "object") {
      configSources = nextSources;
      return;
    }

    const target = normalizePath(typeof engineConfig === "string" ? resolve(root, engineConfig) : root);
    // A string that resolves directly to the active source is an explicit entry
    // file. Otherwise it is a discovery root whose topology can change.
    if (!activeSources.includes(target)) {
      for (const file of entryDiscoveryFiles) nextSources.add(normalizePath(join(target, file)));
    }
    configSources = nextSources;
  }

  function isEntryId(id: string) {
    return id === resolvedEntry || id.startsWith(`${resolvedEntry}?`) || id.startsWith(`\0${resolvedEntry}?`);
  }

  async function resolveEntryId() {
    const { prefix } = await ctx.getVMPRegexes();
    resolvedEntry = `/${prefix}.css`;
    return resolvedEntry;
  }

  const devFonts = new Map<string, BundledAsset>();
  const buildFontReferences = new WeakMap<object, Map<string, string>>();
  const obsoleteBuildCss = new WeakMap<object, Set<string>>();
  function serveFont(asset: BundledAsset): string {
    const name = bundledAssetName(asset);
    devFonts.set(name, asset);
    return `${resolvedViteConfig?.base ?? "/"}__teacss_fonts/${name}`;
  }
  async function generateDevCss() {
    const fonts = `url(${JSON.stringify(`${resolvedViteConfig?.base ?? "/"}__teacss_fonts/`).slice(0, -1)}`;
    // CSS function names are case-insensitive, but Vite looks for a lowercase `url(` to decide whether a
    // stylesheet needs PostCSS. The served font URLs are final, so nothing would rewrite them anyway.
    const css = (await rewriteBundledAssets(await generate(), serveFont)).toString().replaceAll(fonts, `URL${fonts.slice(3)}`);
    devEntryImports = /@import/i.test(css);
    return css;
  }

  async function generate() {
    await ctx.flushTasks();
    const cached = generatedCss;
    if (cached && cached.config === ctx.generator.config && cached.tokens.length === ctx.tokens.size) {
      let index = 0;
      let unchanged = true;
      for (const token of ctx.tokens) {
        if (cached.tokens[index++] !== token) {
          unchanged = false;
          break;
        }
      }
      if (unchanged) return await cached.promise;
    }

    const tokens = [...ctx.tokens];
    const snapshot = {
      config: ctx.generator.config,
      promise: ctx.generator.generate(tokens, { minify: false }).then(({ css }) => css),
      tokens,
    };
    generatedCss = snapshot;
    try {
      return await snapshot.promise;
    } catch (error) {
      if (generatedCss === snapshot) generatedCss = undefined;
      throw error;
    }
  }

  async function finalizeBuildCss(environmentCssMinify: ResolvedConfig["build"]["cssMinify"] | undefined) {
    const css = await generate();
    const config = resolvedViteConfig;
    if (!config || !("environments" in config)) return css;
    const cssMinify = environmentCssMinify ?? config.build.cssMinify;

    const filename = resolve(config.root, resolvedEntry.slice(1));
    const lightningcss = config.css.transformer === "lightningcss";
    const prepared = lightningcss ? prepareEasingStylesheet(css) : css;
    // With lightningcss doing both steps, Vite's preprocessing only inlines @import; the minify pass
    // below applies the same options plus targets, so a stylesheet without @import skips it.
    if (lightningcss && cssMinify === "lightningcss" && !/@import/i.test(prepared)) return minifyWithLightningcss(prepared, filename, config);
    // preprocessCSS never minifies a stylesheet, so it needs no cssMinify override.
    const output = (await preprocessCSS(prepared, filename, config)).code;
    if (!cssMinify) return output;

    if (cssMinify === "esbuild") {
      const esbuild = config.esbuild || {};
      const base = {
        charset: esbuild.charset,
        legalComments: esbuild.legalComments,
        logLevel: esbuild.logLevel,
        logLimit: esbuild.logLimit,
        logOverride: esbuild.logOverride,
      };
      const minify =
        esbuild.minifyIdentifiers != null || esbuild.minifySyntax != null || esbuild.minifyWhitespace != null
          ? {
              minifyIdentifiers: esbuild.minifyIdentifiers ?? true,
              minifySyntax: esbuild.minifySyntax ?? true,
              minifyWhitespace: esbuild.minifyWhitespace ?? true,
            }
          : { minify: true };
      const result = await transformWithEsbuild(
        output,
        filename,
        {
          ...base,
          ...minify,
          loader: "css",
          sourcemap: false,
          target: config.build.cssTarget || undefined,
        },
        undefined,
        config,
        undefined,
        true,
      );
      for (const warning of result.warnings) config.logger.warn(`[esbuild css minify] ${warning.text}`);
      return result.code;
    }

    return minifyWithLightningcss(prepareEasingStylesheet(output), filename, config);
  }

  async function minifyWithLightningcss(css: string, filename: string, config: ResolvedConfig) {
    const { transform } = await import("lightningcss");
    // The input is already guarded and transform() reads no imports, so TeaCSS's repair visitor has nothing to do.
    const visitor = config.css.lightningcss?.visitor;
    const result = transform({
      ...config.css.lightningcss,
      visitor: visitor === easingVisitor ? userVisitor : visitor,
      code: Buffer.from(css),
      cssModules: undefined,
      filename,
      minify: true,
      targets: convertCssTarget(config.build.cssTarget),
    });
    for (const warning of result.warnings) config.logger.warn(`[lightningcss minify] ${warning.message}`);
    return new TextDecoder().decode(result.code);
  }

  function scheduleEntryInvalidation() {
    if (!server) return;
    const activeServer = server;
    if (entryInvalidationTimer) clearTimeout(entryInvalidationTimer);
    entryInvalidationTimer = setTimeout(() => {
      entryInvalidationTimer = undefined;
      const previous = entryInvalidationTask;
      const task = (async () => {
        if (previous) await previous.catch(() => {});
        const settledVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
        if (server !== activeServer || settledVersion >= entryInvalidationVersion) return;
        await waitForTransforms();
        await activeServer.waitForRequestsIdle?.();
        const processedVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
        if (server !== activeServer || processedVersion >= entryInvalidationVersion) return;
        const version = entryInvalidationVersion;
        // A request with a kept query, such as the <link> a ?url import feeds (?direct), has a module of its own.
        for (const environment of Object.values(activeServer.environments ?? {})) {
          for (const [id, variant] of environment.moduleGraph.idToModuleMap) {
            if (id !== resolvedEntry && isEntryId(id)) environment.moduleGraph.invalidateModule(variant);
          }
        }
        const mod = activeServer.moduleGraph.getModuleById(resolvedEntry);
        // No loaded client currently consumes the virtual entry. Treat this
        // version as settled: a later request loads fresh CSS directly, while
        // a later source invalidation advances the version and retries.
        if (!mod) {
          processedEntryInvalidationVersion = version;
          if (entryClientReady) reloadedEntryInvalidationVersion = version;
          return;
        }
        if (entryClientReady) {
          // Refresh through Vite's own file-change pipeline, as if the virtual
          // entry were a stylesheet on disk that just changed. That is the one
          // path every environment's plugins observe: `reloadModule` updates a
          // single environment — `_clientModule ?? _ssrModule` — and neither it
          // nor a graph invalidation runs a `hotUpdate` hook, so a framework
          // that caches rendered CSS outside the module graph never hears
          // about the change. Astro 7 bakes each page's stylesheet text into a
          // virtual module it only invalidates from `hotUpdate`; with a direct
          // reload its SSR renders kept inlining every token discovered before
          // the first client connected, and a client-router swap wrote that
          // stale copy back over the live one.
          //
          // The pipeline invalidates the entry in every environment before the
          // hooks run; the explicit invalidation keeps the graph fresh where a
          // watcher has no listener, such as a test double.
          activeServer.moduleGraph.invalidateModule(mod);
          activeServer.watcher.emit("change", mod.file ?? resolvedEntry);
          reloadedEntryInvalidationVersion = version;
          processedEntryInvalidationVersion = version;
        } else {
          // Keep transformRequest consumers fresh without broadcasting HMR to a
          // client whose virtual stylesheet context is not ready (or absent).
          activeServer.moduleGraph.invalidateModule(mod);
          processedEntryInvalidationVersion = version;
        }
      })();
      entryInvalidationTask = task;
      task.then(
        () => {
          if (entryInvalidationTask !== task) return;
          entryInvalidationTask = undefined;
          const settledVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
          if (server === activeServer && settledVersion < entryInvalidationVersion) scheduleEntryInvalidation();
        },
        (error) => {
          if (entryInvalidationTask === task) entryInvalidationTask = undefined;
          activeServer.config.logger.error("TeaCSS failed to invalidate its virtual stylesheet", { error });
        },
      );
    }, ENTRY_INVALIDATION_DEBOUNCE_MS);
  }

  function invalidateEntry() {
    clearGeneratedCss();
    if (!server) return;
    entryInvalidationVersion++;
    scheduleEntryInvalidation();
  }

  function invalidateChangedModules(ids: string[]) {
    if (!server) return;
    let invalidated = false;
    for (const id of ids) {
      const mod = server.moduleGraph.getModuleById(id);
      if (!mod) continue;
      server.moduleGraph.invalidateModule(mod);
      invalidated = true;
    }
    if (invalidated) server.ws.send({ type: "full-reload" });
  }

  function disposeServerBindings() {
    if (entryInvalidationTimer) clearTimeout(entryInvalidationTimer);
    entryInvalidationTimer = undefined;
    entryClientReady = false;
    removeEntryReadyListener?.();
    removeEntryReadyListener = undefined;
    removeServerCloseListener?.();
    removeServerCloseListener = undefined;
    server = undefined;
    entryInvalidationTask = undefined;
  }

  function bindServer(_server: ViteDevServer, clientReady = false) {
    disposeServerBindings();
    server = _server;
    entryClientReady = clientReady;
    const entryReady = () => {
      if (server !== _server) return;
      entryClientReady = true;
      if (reloadedEntryInvalidationVersion < entryInvalidationVersion) scheduleEntryInvalidation();
    };
    _server.hot?.on(ENTRY_READY_EVENT, entryReady);
    removeEntryReadyListener = () => _server.hot?.off(ENTRY_READY_EVENT, entryReady);
    if (_server.httpServer) {
      const close = () => {
        if (server === _server) {
          disposeBindings();
          void closeDeclarationWatcher();
        }
      };
      _server.httpServer.once("close", close);
      removeServerCloseListener = () => _server.httpServer?.off("close", close);
    }
  }

  function ensureInvalidationBinding() {
    disposeInvalidation ??= ctx.onInvalidate(invalidateEntry);
  }

  function disposeBindings() {
    clearGeneratedCss();
    disposeServerBindings();
    disposeInvalidation?.();
    disposeInvalidation = undefined;
  }

  async function transformModule(code: string, id: string) {
    const request = {};
    latestTransforms.set(id, request);
    moduleSources.set(id, code);
    try {
      const transformed = await applyTransformerPipeline(ctx, code, id);
      if (latestTransforms.get(id) !== request) return transformed ?? null;
      if (transformed) moduleOutputs.set(id, transformed.code);
      else moduleOutputs.delete(id);
      if (ctx.filter(code, id)) {
        await ctx.extract(transformed?.code ?? code, id);
      } else {
        if (ctx.modules.has(id)) await ctx.extract("", id);
      }
      return transformed ?? null;
    } finally {
      if (latestTransforms.get(id) === request) latestTransforms.delete(id);
    }
  }

  async function trackTransform(code: string, id: string) {
    if (configReplay) await configReplay;
    const task = transformModule(code, id);
    const settled = task.then(
      () => {},
      () => {},
    );
    pendingTransforms.add(settled);
    try {
      return await task;
    } finally {
      pendingTransforms.delete(settled);
    }
  }

  async function reconcileBuildModules(moduleIds: Iterable<string>) {
    const activeIds = new Set(moduleIds);
    // Only reconcile modules owned by Vite's transform hook. Transformers may
    // register their own virtual extraction modules in the shared runtime, and
    // those IDs are intentionally absent from Rollup's module graph.
    const trackedIds = new Set([...moduleSources.keys(), ...moduleOutputs.keys()]);
    const removals: Promise<void>[] = [];
    for (const id of trackedIds) {
      if (activeIds.has(id)) continue;
      latestTransforms.delete(id);
      moduleSources.delete(id);
      moduleOutputs.delete(id);
      removals.push(ctx.extract("", id));
    }
    await Promise.all(removals);
  }

  async function waitForTransforms() {
    while (pendingTransforms.size) await Promise.all(pendingTransforms);
  }

  async function replayModules() {
    const sources = Array.from(moduleSources);
    const previousOutputs = new Map(sources.map(([id, code]) => [id, moduleOutputs.get(id) ?? code]));
    try {
      await ctx.reloadConfig();
    } finally {
      recordConfigSources(ctx.root);
      if (server || watchTrigger) await startDeclarationWatcher();
    }
    await resolveEntryId();
    const changedModules: string[] = [];
    for (const [id, code] of sources) {
      const output = getModuleOutput(ctx, id) ?? code;
      if (output === code) moduleOutputs.delete(id);
      else moduleOutputs.set(id, output);
      if (output !== previousOutputs.get(id)) changedModules.push(id);
    }
    invalidateChangedModules(changedModules);
  }

  async function scheduleConfigReplay() {
    const previous = configReplay;
    const replay = (async () => {
      if (previous) await previous.catch(() => {});
      await waitForTransforms();
      await replayModules();
    })();
    configReplay = replay;
    try {
      await replay;
    } finally {
      if (configReplay === replay) configReplay = undefined;
    }
  }

  const main: Plugin = {
    name: "teacss",
    enforce: "pre",

    // Default-on: route Vite's CSS pipeline through lightningcss (transform +
    // minify) in place of PostCSS + esbuild. Disable with `lightningcss: false`.
    // Only set fields the user left unset, so an explicit `css.transformer` /
    // `build.cssMinify` is never overridden. By default the dev server keeps
    // Vite's PostCSS transformer: with no PostCSS config it skips stylesheets
    // without `url()` or `@import`, so the generated sheet is not reparsed on
    // every save. An explicit `lightningcss` option applies to dev as well.
    config(userConfig, env) {
      userCssMinify = undefined;
      if (lightningcss === false) return;
      const options = typeof lightningcss === "object" ? lightningcss : undefined;
      const patch: ViteUserConfig = {};
      if (userConfig.css?.transformer === undefined && (env.command === "build" || lightningcss !== undefined)) {
        patch.css = { transformer: "lightningcss", ...(options ? { lightningcss: options } : {}) };
      }
      if (userConfig.build?.cssMinify !== undefined) return patch;
      userCssMinify = new Set(Object.entries(userConfig.environments ?? {}).flatMap(([name, options]) => (options.build?.cssMinify === undefined ? [] : [name])));
      // With `build.minify: false` Vite resolves an unset `cssMinify` to off; keep it that way.
      if (userConfig.build?.minify !== false) patch.build = { cssMinify: "lightningcss" };
      return patch;
    },

    // An environment's options carry the top-level `build` after every plugin's `config` hook, the
    // `cssMinify` set above included, so a later plugin's choice is kept and an environment's own
    // `build.minify: false` turns ours back off.
    configEnvironment(name, environment) {
      if (!userCssMinify || userCssMinify.has(name)) return null;
      const { cssMinify, minify } = environment.build ?? {};
      if (cssMinify === undefined) return minify === false ? null : { build: { cssMinify: "lightningcss" } };
      return cssMinify === "lightningcss" && minify === false ? { build: { cssMinify: false } } : null;
    },

    async configResolved(config) {
      resolvedViteConfig = config;
      if (config.css.transformer === "lightningcss") {
        const { createEasingImportVisitor } = await import("./easing-imports");
        const options = config.css.lightningcss ?? {};
        userVisitor = options.visitor;
        // The `teacss:easing-source` hook guards the dev entry before Vite compiles it; only its imports need repair.
        easingVisitor = createEasingImportVisitor(options, true, (filename) => isDev && filename === resolvedEntry && !devEntryImports);
        config.css.lightningcss = { ...options, visitor: easingVisitor };
      }
      isDev = config.command === "serve";
      await ctx.updateRoot(config.root);
      recordConfigSources(config.root);
      if (!ctx.getConfigFileList().length && !ctx.generator.config.presets.length && !ctx.generator.config.rulesSize) {
        config.logger.warn(`[teacss] No CSS entry was found in ${config.root} and no presets are configured, so the generated stylesheet is empty. Add index.css or src/index.css with @presets and @teacss, or point "teacss.entry" in package.json at your entry.`);
      }
      await resolveEntryId();
      ensureInvalidationBinding();
    },

    async buildStart() {
      buildFontReferences.set(this.environment ?? ctx, new Map());
      obsoleteBuildCss.set(this.environment ?? ctx, new Set());
      buildEntryLoaded = false;
      finalizedBuildCss = undefined;
      finalizedBuildCssHash = undefined;
      ensureInvalidationBinding();
      recordConfigSources();
      if (!isDev && resolvedViteConfig?.build?.watch) {
        if (!watchTrigger) {
          watchTriggerDirectory = realpathSync(mkdtempSync(join(tmpdir(), "teacss-vite-watch-")));
          watchTrigger = join(watchTriggerDirectory, "invalidate");
          writeFileSync(watchTrigger, "0");
        }
        addConfigWatchFiles((file) => this.addWatchFile(file));
        await startDeclarationWatcher();
      } else addConfigWatchFiles((file) => this.addWatchFile(file));
    },

    async buildEnd(error) {
      if (isDev || error) return;
      if (typeof this.getModuleIds === "function") await reconcileBuildModules(this.getModuleIds());
      const entryInGraph = buildEntryLoaded || (typeof this.getModuleInfo === "function" && this.getModuleInfo(resolvedEntry) != null);
      if (!entryInGraph) {
        finalizedBuildCssHash = undefined;
        return;
      }
      // Finish after every module has been scanned and before output hashing.
      // In cached Rolldown watch builds, async renderStart work can overlap
      // augmentChunkHash and therefore cannot safely publish this digest.
      finalizedBuildCss = await finalizeBuildCss(this.environment?.config?.build?.cssMinify);
      const references = buildFontReferences.get(this.environment ?? ctx) ?? new Map<string, string>();
      buildFontReferences.set(this.environment ?? ctx, references);
      // Frameworks such as Astro inventory assets before late CSS finalization.
      for (const { asset } of collectBundledAssets(finalizedBuildCss)) {
        if (!references.has(asset.digest)) references.set(asset.digest, this.emitFile({ type: "asset", name: bundledAssetName(asset), source: asset.bytes }));
      }
      finalizedBuildCssHash = createHash("sha256").update(finalizedBuildCss).digest("hex");
    },

    configureServer(_server) {
      // A replaced server still on record means the last restart failed and Vite never closed its new server.
      if (!replaced && server?.environments && server !== _server) replaced = { server, config: server.config, clientReady: entryClientReady };
      bindServer(_server);
      _server.middlewares?.use((request, response, next) => {
        const prefix = `${_server.config.base}__teacss_fonts/`;
        const pathname = request.url?.split("?", 1)[0];
        const asset = pathname?.startsWith(prefix) ? devFonts.get(pathname.slice(prefix.length)) : undefined;
        if (!asset) return next();
        response.setHeader("Content-Type", "font/woff2");
        response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        response.end(asset.bytes);
      });
      void startDeclarationWatcher().catch((error) => _server.config?.logger.error(String(error)));
      // Regenerate the virtual stylesheet when the config reloads.
      ensureInvalidationBinding();
    },

    async closeBundle() {
      const environment = this?.environment;
      const owns = (candidate: ViteDevServer | undefined) => environment !== undefined && candidate?.environments?.[environment.name] === environment;
      if (environment && server?.environments && !owns(server)) {
        // Another server is closing: the one a restart replaced, or a build that shares these plugin instances.
        if (owns(replaced?.server)) replaced = undefined;
        return;
      }
      if (replaced && owns(server)) {
        // A restart failed after its new server was configured, and Vite closes that server and keeps the old one.
        const previous = replaced;
        replaced = undefined;
        resolvedViteConfig = previous.config ?? resolvedViteConfig;
        bindServer(previous.server, previous.clientReady);
        invalidateEntry();
        return;
      }
      replaced = undefined;
      disposeBindings();
      if (isDev || !resolvedViteConfig?.build?.watch) await closeDeclarationWatcher();
    },

    async closeWatcher() {
      disposeBindings();
      await closeDeclarationWatcher();
    },

    transformIndexHtml: {
      order: "pre",
      async handler(html, { filename }) {
        if (ctx.filter(html, filename)) await ctx.extract(html, filename);
        else if (ctx.modules.has(filename)) await ctx.extract("", filename);
      },
    },

    async resolveId(id) {
      const queryStart = id.indexOf("?");
      const path = queryStart < 0 ? id : id.slice(0, queryStart);
      const query = queryStart < 0 ? "" : id.slice(queryStart);
      if (!ENTRY_IDS.has(path) && !ENTRY_IDS.has(path.replace(/^\//, "")) && !(query && (path === resolvedEntry || path === `\0${resolvedEntry}`))) return null;
      if (!ENTRY_QUERY_RE.test(query)) return resolvedEntry;
      // The dev server checks that an id with ?raw, ?url or ?inline is a file it may read, unless the id is virtual.
      return `${isDev ? "\0" : ""}${resolvedEntry}${query}`;
    },

    async load(id) {
      if (!isEntryId(id)) return null;
      if (URL_QUERY_RE.test(id)) {
        // In a build vite:css turns the import into a CSS file, as for a stylesheet on disk; in dev the entry's URL serves the current CSS.
        if (!isDev) return null;
        const config = this.environment?.config ?? resolvedViteConfig;
        return `export default ${JSON.stringify(`${config?.server?.origin ?? ""}${config?.base ?? "/"}${resolvedEntry.slice(1)}`)}`;
      }
      // Dev serves the freshly generated CSS; build emits a marker that `renderChunk`
      // and `generateBundle` rewrite once every module has been scanned.
      let css: string;
      if (isDev) css = await generateDevCss();
      else {
        buildEntryLoaded = true;
        css = (this.environment?.config?.build?.cssMinify ?? resolvedViteConfig?.build?.cssMinify) === "esbuild" ? MINIFIED_PLACEHOLDER : BUILD_PLACEHOLDER;
      }
      // Vite keeps a ?raw id out of its CSS pipeline, so the module must be JavaScript.
      return RAW_QUERY_RE.test(id) ? { code: `export default ${JSON.stringify(css)}`, map: { mappings: "" }, moduleType: "js" } : css;
    },

    async transform(code, id) {
      if (isEntryId(id)) return null;
      // Run the source transformers in enforce order so `pre` transformers
      // (e.g. `transformerCompileClass`, which rewrites `:css: …` before
      // extraction) and `default` ones (e.g. `@apply` in `.css`) both fire. Each
      // phase threads its output forward; a given file is normally changed by at
      // most one phase, so the last phase's sourcemap maps back to the original.
      const transformed = await trackTransform(code, id);
      if (!isDev || !/\.css(?:$|\?)/i.test(id)) return transformed;
      const output = await rewriteBundledAssets(transformed?.code ?? code, serveFont);
      if (!output.hasChanged()) return transformed;
      const map = output.generateMap({ hires: true, includeContent: true, source: id }) as EncodedSourceMap;
      return { code: output.toString(), map: transformed?.map ? remapping([map, transformed.map], () => null).toString() : map };
    },

    async watchChange(id, change) {
      const configChanged = id === watchTrigger || configSources.has(normalizePath(id));

      if (configChanged) {
        try {
          await scheduleConfigReplay();
        } finally {
          addConfigWatchFiles((file) => this.addWatchFile(file));
        }
      } else if (configReplay) await configReplay;

      if (change.event === "delete") {
        const deletedModuleIds = new Set([id]);
        for (const moduleId of [...ctx.modules.keys(), ...latestTransforms.keys(), ...moduleSources.keys()]) {
          if (moduleId === id || moduleId.startsWith(`${id}?`)) deletedModuleIds.add(moduleId);
        }
        for (const moduleId of deletedModuleIds) {
          latestTransforms.delete(moduleId);
          moduleSources.delete(moduleId);
          moduleOutputs.delete(moduleId);
        }
        await Promise.all(Array.from(deletedModuleIds, (moduleId) => ctx.extract("", moduleId)));
      }
    },

    // Build: run the final generated stylesheet through the resolved Vite CSS
    // pipeline, then emit it again so Rollup hashes its real contents.
    async generateBundle(options, bundle) {
      if (isDev) return;
      let css: string | undefined;
      const fontReferences = buildFontReferences.get(this.environment ?? ctx) ?? new Map<string, string>();
      for (const [bundleName, file] of Object.entries(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        const source = typeof file.source === "string" ? file.source : new TextDecoder().decode(file.source);
        const hasPlaceholder = source.includes(CSS_PLACEHOLDER.slice(1));
        if (!hasPlaceholder && !source.includes(";teacss=v1-")) continue;
        if (hasPlaceholder) css ??= finalizedBuildCss ?? (await finalizeBuildCss(this.environment?.config?.build?.cssMinify));
        const fontFiles = new Set<string>();
        const cssAssetName = file.name || basename(file.fileName);
        const renderFonts = async (cssFileName: string) =>
          (
            await rewriteBundledAssets(
              source.replace(BUILD_PLACEHOLDER_RE, () => css ?? "").replaceAll(MINIFIED_PLACEHOLDER, () => css ?? ""),
              (asset) => {
                let reference = fontReferences.get(asset.digest);
                if (!reference) {
                  reference = this.emitFile({ type: "asset", name: bundledAssetName(asset), source: asset.bytes });
                  fontReferences.set(asset.digest, reference);
                }
                const fileName = this.getFileName(reference);
                fontFiles.add(fileName);
                return this.environment ? cssAssetUrl(this.environment.config, cssAssetName, cssFileName, fileName) : `/${fileName}`;
              },
            )
          ).toString();
        let finalSource = await renderFonts(file.fileName);

        for (const output of Object.values(bundle)) {
          // A chunk lists a stylesheet imported with ?url among its assets.
          const metadata = output.type === "chunk" ? output.viteMetadata : undefined;
          if (metadata?.importedCss.has(file.fileName) || metadata?.importedAssets.has(file.fileName)) {
            for (const fontFile of fontFiles) metadata.importedAssets.add(fontFile);
          }
        }

        // Direct hook tests do not provide a resolved Vite config. Production
        // builds always do, and only hashed output names need a replacement
        // asset; fixed names can safely keep the original asset identity.
        let contentChangesFileName = typeof options.assetFileNames !== "string" || options.assetFileNames.includes("[hash");
        if (typeof options.assetFileNames === "function") {
          const assetInfo = {
            name: file.name,
            names: file.names,
            originalFileName: file.originalFileName ?? undefined,
            originalFileNames: file.originalFileNames,
            type: "asset" as const,
          };
          const originalPattern = options.assetFileNames({ ...assetInfo, source: file.source });
          const finalPattern = options.assetFileNames({ ...assetInfo, source: finalSource });
          contentChangesFileName = finalPattern.includes("[hash") || finalPattern !== originalPattern;
        }
        if (!resolvedViteConfig || !("environments" in resolvedViteConfig) || !contentChangesFileName) {
          file.source = finalSource;
          continue;
        }

        const emitCss = (source: string) =>
          this.getFileName(
            this.emitFile({
              type: "asset",
              name: cssAssetName,
              ...(file.originalFileName ? { originalFileName: file.originalFileName } : {}),
              source,
            }),
          );
        let nextFileName = emitCss(finalSource);
        const relocatedSource = await renderFonts(nextFileName);
        if (relocatedSource !== finalSource) {
          const obsolete = obsoleteBuildCss.get(this.environment ?? ctx) ?? new Set<string>();
          obsolete.add(nextFileName);
          obsoleteBuildCss.set(this.environment ?? ctx, obsolete);
          finalSource = relocatedSource;
          nextFileName = emitCss(finalSource);
          if ((await renderFonts(nextFileName)) !== finalSource) throw new Error("TeaCSS CSS output naming changes its font-relative directory after URL resolution");
        }
        // In a builder, `resolvedViteConfig` is whichever environment resolved last; this output is this environment's.
        const environmentConfig = this.environment?.config ?? resolvedViteConfig;
        const manifestFileNames = new Set<string>();
        const manifest = environmentConfig.build.manifest;
        const ssrManifest = environmentConfig.build.ssrManifest;
        if (manifest) manifestFileNames.add(typeof manifest === "string" ? manifest : ".vite/manifest.json");
        if (ssrManifest) manifestFileNames.add(typeof ssrManifest === "string" ? ssrManifest : ".vite/ssr-manifest.json");
        for (const output of Object.values(bundle)) {
          if (output.viteMetadata?.importedCss.delete(file.fileName)) {
            output.viteMetadata.importedCss.add(nextFileName);
          }
          if (output.type === "chunk") {
            output.code = replaceVitePreloadReference(output.code, file.fileName, nextFileName);
            // A chunk that imports the entry with ?url holds the stylesheet's URL, which ends in its hashed name.
            if (output.viteMetadata?.importedAssets.delete(file.fileName)) {
              output.viteMetadata.importedAssets.add(nextFileName);
              output.code = output.code.replaceAll(basename(file.fileName), basename(nextFileName));
            }
          } else if (output !== file && typeof output.source === "string") {
            if (manifestFileNames.has(output.fileName)) {
              output.source = replaceManifestReference(output.source, file.fileName, nextFileName);
            } else if (output.fileName.endsWith(".html")) {
              // Vite writes HTML before it emits the `build.cssCodeSplit: false` stylesheet.
              output.source = replaceHtmlReference(output.source, htmlAssetUrl(environmentConfig, output.fileName, file.fileName), htmlAssetUrl(environmentConfig, output.fileName, nextFileName));
            }
          }
        }
        delete bundle[bundleName];
      }
    },
  };

  const api: Plugin = {
    name: "teacss:api",
    enforce: "post",
    api: {
      getContext: () => ctx,
      getMode: () => "global",
    } satisfies TeacssVitePluginAPI,
    transform(code, id) {
      if (!isDev || id !== resolvedEntry || !code.includes("import.meta.hot")) return null;
      return `${code}\nimport.meta.hot.send(${JSON.stringify(ENTRY_READY_EVENT)});`;
    },
    augmentChunkHash() {
      return finalizedBuildCssHash;
    },
    // An entry imported with ?inline or ?raw, and the styles vite:css-post injects into an iife or umd chunk,
    // reach the chunk as a string. The chunk's hash already follows the generated CSS through augmentChunkHash.
    async renderChunk(code, chunk) {
      if (isDev || code.search(PLACEHOLDER_IN_JS_RE) === -1) return null;
      const config = this.environment?.config ?? resolvedViteConfig;
      let css = finalizedBuildCss ?? (await finalizeBuildCss(this.environment?.config?.build?.cssMinify));
      // No static font URL is right for every page that uses the CSS with a relative base or in a library, so the fonts stay embedded there.
      if (config && config.base !== "./" && config.base !== "" && !config.build.lib) {
        const fontReferences = buildFontReferences.get(this.environment ?? ctx) ?? new Map<string, string>();
        buildFontReferences.set(this.environment ?? ctx, fontReferences);
        css = (
          await rewriteBundledAssets(css, (asset) => {
            let reference = fontReferences.get(asset.digest);
            if (!reference) {
              reference = this.emitFile({ type: "asset", name: bundledAssetName(asset), source: asset.bytes });
              fontReferences.set(asset.digest, reference);
            }
            const fileName = this.getFileName(reference);
            chunk.viteMetadata?.importedAssets.add(fileName);
            return `${decodeURI(config.base)}${fileName}`;
          })
        ).toString();
      }
      const literal = JSON.stringify(css).slice(1, -1).replace(/['`$]/g, "\\$&");
      return { code: code.replace(PLACEHOLDER_IN_JS_RE, () => literal), map: null };
    },
    generateBundle: {
      order: "post",
      async handler(options, bundle) {
        const finalize = main.generateBundle;
        if (typeof finalize === "function") await finalize.call(this, options, bundle, false);
        const obsolete = obsoleteBuildCss.get(this.environment ?? ctx);
        for (const fileName of obsolete ?? []) delete bundle[fileName];
        obsolete?.clear();
      },
    },
  };

  function easingGuard(enforce?: "pre"): Plugin {
    return {
      name: enforce ? "teacss:easing-source" : "teacss:easing-output",
      enforce,
      transform(code, id) {
        const config = resolvedViteConfig;
        if (!config || (config.css.transformer !== "lightningcss" && config.build.cssMinify !== "lightningcss")) return null;
        // The normal hook also sees CSS after Vite's preprocessors/PostCSS and
        // before vite:css-post performs inline or bundle minification.
        if (!/\.(?:css|scss|sass|less|styl|stylus|sss)(?:$|\?)/i.test(id) || /[?&](?:raw|url)(?:&|$)/.test(id)) return null;
        // Preprocessor input is not CSS. The normal hook handles its output.
        if (enforce && (config.css.transformer !== "lightningcss" || !/\.css(?:$|\?)/i.test(id))) return null;
        const source = new MagicString(code);
        prepareEasingCss(source);
        if (!source.hasChanged()) return null;
        return { code: source.toString(), map: source.generateMap({ hires: true, includeContent: true, source: id }) };
      },
    };
  }

  return [main, api, easingGuard("pre"), easingGuard()];
}
