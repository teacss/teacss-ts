import type { IncomingMessage, ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import type { TeacssGenerator, TeacssPluginContext } from "@teacss/core";
import { SKIP_END_COMMENT, SKIP_START_COMMENT } from "@teacss/core";
import type {} from "@vitejs/devtools-kit"; // type-only: augments vite's Plugin with `devtools` (erased at runtime)
import sirv from "sirv";
import type { Plugin, ViteDevServer } from "vite";
import { isInspectorRequestAllowed } from "./access";
import { allTokens, generateDTO, type ModuleTokens } from "./analyzer";
import { API_BASE, CLIENT_BASE, type ConfigSummary, type OverviewInfo, type ProjectInfo } from "./types";

export type { ModuleTokens } from "./analyzer";
export { categoryOf, generateDTO } from "./analyzer";
export * from "./types";

/** The Vite plugin API the main `pluginTeacss()` plugin exposes (see @teacss/vite). */
interface TeacssApi {
  getContext: () => TeacssPluginContext;
}

/** One scanned module the inspector tracks: its source + the tokens it used. */
interface ModuleEntry {
  code: string;
  tokens: Set<string>;
}

/** The inspector's per-module state, shared between the plugin and the API. */
export interface InspectorStore {
  /** Clean id (no `?query`) → entry. */
  modules: Map<string, ModuleEntry>;
  /** Bumped whenever `modules` or the config changes — keys the overview cache. */
  version: () => number;
}

/** Strip a Vite id's `?query` (e.g. `?v=hash`, `?inline`) for a stable key. */
const cleanId = (id: string) => id.split("?")[0];

/** Keep semantic submodule queries while removing Vite's transient cache key. */
const modulePartId = (id: string) => id.replace(/([?&])(?:t|v)=[^&]+$/, "").replace(/\?$/, "");

/** `id → tokens` view of the store, for the analyzer's module attribution. */
function tokenView(modules: Map<string, ModuleEntry>): ModuleTokens {
  const view: ModuleTokens = new Map();
  for (const [id, entry] of modules) view.set(id, entry.tokens);
  return view;
}

const MAX_REPL_INPUT = 50_000;
const SKIP_COMMENT_MATCHER = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");

function stripSkippedCode(code: string) {
  if (!code.includes(SKIP_START_COMMENT) || !code.includes(SKIP_END_COMMENT)) return code;
  return code.replace(SKIP_COMMENT_MATCHER, "");
}

async function configSummary(generator: TeacssGenerator): Promise<ConfigSummary> {
  // A Rust facade generator serves `config.rules` only after loading the TypeScript engine.
  await (generator as unknown as { [key: symbol]: (() => Promise<unknown>) | undefined })[Symbol.for("@teacss/engine/materialize")]?.();
  const config = generator.config as unknown as {
    presets: { name?: string }[];
    layers: Record<string, number>;
    rules: unknown[];
    shortcuts: unknown[] | Record<string, unknown>;
    theme: Record<string, unknown>;
  };
  return {
    presets: config.presets.map((p) => p.name).filter((n): n is string => Boolean(n)),
    layers: Object.entries(config.layers).sort((a, b) => a[1] - b[1]),
    rules: config.rules.length,
    shortcuts: Array.isArray(config.shortcuts) ? config.shortcuts.length : Object.keys(config.shortcuts).length,
    themeKeys: Object.keys(config.theme),
  };
}

async function projectInfo(ctx: TeacssPluginContext, generator: TeacssGenerator, modules: Map<string, ModuleEntry>): Promise<ProjectInfo> {
  return {
    version: generator.version,
    root: ctx.root,
    modules: [...modules.keys()].sort(),
    configSources: ctx.getConfigFileList?.() ?? [],
    config: await configSummary(generator),
  };
}

const gzipLen = (css: string) => gzipSync(Buffer.from(css)).length;

/**
 * A connect-style request handler serving the inspector's JSON API. Reads the
 * live generator/context plus the per-module `store` the plugin tracks. Mount it
 * under `/${API_BASE}`. The `/overview` response is cached on the store version.
 */
export function createInspectorApi(ctx: TeacssPluginContext, store: InspectorStore) {
  let overviewCache: { version: number; data: OverviewInfo } | undefined;

  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    const send = (data: unknown, status = 200) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };

    // Host alone is client-controlled. Require it and the actual socket peer to
    // be loopback before exposing project paths, source, or generated CSS.
    if (!isInspectorRequestAllowed(req.headers.host, req.socket?.remoteAddress)) return send({ error: "forbidden" }, 403);

    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      await ctx.ready;
      const generator = ctx.generator;
      const { modules } = store;

      switch (url.pathname) {
        case "/":
        case "": {
          return send(await projectInfo(ctx, generator, modules));
        }
        case "/overview": {
          const v = store.version();
          if (overviewCache?.version === v) return send(overviewCache.data);
          const moduleTokens = tokenView(modules);
          const tokens = allTokens(moduleTokens);
          for (const token of ctx.tokens) tokens.add(token);
          const dto = await generateDTO(generator, tokens, { moduleTokens });
          const data: OverviewInfo = { ...dto, gzipSize: gzipLen(dto.css) };
          overviewCache = { version: v, data };
          return send(data);
        }
        case "/repl": {
          const token = url.searchParams.get("token") ?? "";
          if (token.length > MAX_REPL_INPUT) return send({ error: "input too large" }, 413);
          const safelist = url.searchParams.get("safelist") === "true";
          return send(await generateDTO(generator, token, { safelist }));
        }
        case "/module": {
          const id = url.searchParams.get("id") ?? "";
          const entry = modules.get(id);
          if (!entry) return send({ error: "module not found" }, 404);
          const dto = await generateDTO(generator, entry.tokens, { id, moduleTokens: tokenView(modules) });
          return send({ ...dto, id, code: entry.code, gzipSize: gzipLen(dto.css) });
        }
        default:
          return next();
      }
    } catch (error) {
      send({ error: error instanceof Error ? error.message : String(error) }, 500);
    }
  };
}

/**
 * Vite plugin: mounts the TeaCSS inspector on the dev server. Add it alongside
 * `pluginTeacss()` — it discovers the live context through that plugin's `teacss:api`
 * and serves the UI at `/${CLIENT_BASE}` with its JSON API at `/${API_BASE}`.
 * Dev-only (`apply: "serve"`).
 */
export function pluginInspector(): Plugin {
  const modules = new Map<string, ModuleEntry>();
  const moduleParts = new Map<string, Map<string, ModuleEntry>>();
  const latestModuleTransforms = new Map<string, object>();
  let version = 0;
  const bump = () => {
    version++;
  };
  const store: InspectorStore = { modules, version: () => version };
  let ctx: TeacssPluginContext | undefined;
  let disposeInvalidation: (() => void) | undefined;
  let activeServer: ViteDevServer | undefined;
  let removeServerCloseListener: (() => void) | undefined;

  function rebuildModule(key: string) {
    const parts = moduleParts.get(key);
    if (!parts?.size) {
      moduleParts.delete(key);
      modules.delete(key);
      return;
    }
    if (parts.size === 1) {
      modules.set(key, parts.values().next().value as ModuleEntry);
      return;
    }

    const tokens = new Set<string>();
    for (const part of parts.values()) for (const token of part.tokens) tokens.add(token);
    const code = parts.get(key)?.code ?? [...parts.values()].map((part) => part.code).join("\n");
    modules.set(key, { code, tokens });
  }

  function deleteModulePart(key: string, partId: string) {
    const parts = moduleParts.get(key);
    if (!parts?.delete(partId)) return false;
    rebuildModule(key);
    return true;
  }

  function unlinkModule(file: string) {
    const key = cleanId(file);
    const partId = modulePartId(file);
    if (partId !== key) {
      latestModuleTransforms.delete(partId);
      if (deleteModulePart(key, partId)) bump();
      return;
    }
    for (const pendingId of latestModuleTransforms.keys()) {
      if (cleanId(pendingId) === key) latestModuleTransforms.delete(pendingId);
    }
    const hadParts = moduleParts.delete(key);
    const hadModule = modules.delete(key);
    if (hadParts || hadModule) bump();
  }

  function disposeServerBindings() {
    removeServerCloseListener?.();
    removeServerCloseListener = undefined;
    activeServer?.watcher.off("unlink", unlinkModule);
    activeServer = undefined;
  }

  function resetModules() {
    latestModuleTransforms.clear();
    const changed = modules.size > 0 || moduleParts.size > 0;
    modules.clear();
    moduleParts.clear();
    if (changed) bump();
  }

  function disposePluginBindings() {
    disposeServerBindings();
    disposeInvalidation?.();
    disposeInvalidation = undefined;
    resetModules();
    ctx = undefined;
  }

  return {
    name: "teacss:inspector",
    apply: "serve",

    configResolved(config) {
      disposeInvalidation?.();
      disposeInvalidation = undefined;
      const api = config.plugins.find((p) => p.name === "teacss:api")?.api as TeacssApi | undefined;
      const nextContext = api?.getContext?.();
      if (ctx !== nextContext) {
        disposeServerBindings();
        resetModules();
      }
      ctx = nextContext;
      if (!ctx) config.logger.warn("[teacss:inspector] no pluginTeacss() plugin found — the inspector is disabled.");
      // Config/regeneration invalidates the overview cache.
      else disposeInvalidation = ctx.onInvalidate(bump);
    },

    async transform(code, id) {
      const activeContext = ctx;
      if (!activeContext) return null;
      const key = cleanId(id);
      const partId = modulePartId(id);
      const request = {};
      latestModuleTransforms.set(partId, request);
      if (!activeContext.filter(code, id)) {
        latestModuleTransforms.delete(partId);
        if (deleteModulePart(key, partId)) bump();
        return null;
      }
      try {
        await activeContext.ready;
        // Mirror the engine's extraction: strip `@teacss-skip` regions so the
        // inspector counts the same tokens the real stylesheet contains.
        const tokens = (await activeContext.generator.applyExtractors(stripSkippedCode(code), id, new Set<string>())) as Set<string>;
        if (ctx !== activeContext || latestModuleTransforms.get(partId) !== request) return null;
        // Aggregate semantic query submodules under a single source-file entry.
        // An empty part removes only its own contribution, not sibling parts.
        if (tokens.size) {
          let parts = moduleParts.get(key);
          if (!parts) moduleParts.set(key, (parts = new Map()));
          parts.set(partId, { code, tokens });
          rebuildModule(key);
          bump();
        } else if (deleteModulePart(key, partId)) bump();
        return null;
      } finally {
        if (latestModuleTransforms.get(partId) === request) latestModuleTransforms.delete(partId);
      }
    },

    async configureServer(server) {
      const activeContext = ctx;
      if (!activeContext) return;
      await activeContext.ready;
      if (ctx !== activeContext || activeServer === server) return;
      disposeServerBindings();
      activeServer = server;
      // Evict deleted/renamed files so they leave the sidebar and overview.
      server.watcher.on("unlink", unlinkModule);
      if (server.httpServer) {
        const close = () => {
          if (activeServer === server) disposePluginBindings();
        };
        server.httpServer.once("close", close);
        removeServerCloseListener = () => server.httpServer?.off("close", close);
      }
      const clientDir = fileURLToPath(new URL("./client", import.meta.url));
      server.middlewares.use(`/${CLIENT_BASE}`, sirv(clientDir, { single: true, dev: true }));
      server.middlewares.use(`/${API_BASE}`, createInspectorApi(activeContext, store));
      server.config.logger.info(`\n  \x1b[32m➜\x1b[0m  \x1b[36mTeaCSS Inspector\x1b[0m: \x1b[2mhttp://localhost:${server.config.server.port ?? 5173}/${CLIENT_BASE}/\x1b[0m\n`);
    },

    closeBundle() {
      disposePluginBindings();
    },

    // Register the inspector as an iframe dock in Vite DevTools (when present) —
    // points at the SPA already served at `/${CLIENT_BASE}`. `ctx` is typed loosely
    // to avoid a hard dependency on the experimental kit's evolving shape.
    devtools: {
      setup(devtools) {
        devtools.docks.register({
          id: "teacss",
          title: "TeaCSS",
          icon: "mdi:tea",
          type: "iframe",
          url: `/${CLIENT_BASE}/`,
        });
      },
    },
  };
}
