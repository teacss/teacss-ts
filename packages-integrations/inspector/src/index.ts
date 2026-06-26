import type { IncomingMessage, ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import type { TeacssGenerator, TeacssPluginContext } from "@teacss/core";
import sirv from "sirv";
import type { Plugin } from "vite";
import { allTokens, generateDTO, type ModuleTokens } from "./analyzer";
import { API_BASE, CLIENT_BASE, type ConfigSummary, type ProjectInfo } from "./types";

export type { ModuleTokens } from "./analyzer";
export { categoryOf, generateDTO } from "./analyzer";
export * from "./types";

/** The Vite plugin API the main `teacss()` plugin exposes (see @teacss/vite). */
interface TeacssApi {
  getContext: () => TeacssPluginContext;
}

function configSummary(generator: TeacssGenerator): ConfigSummary {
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

function projectInfo(ctx: TeacssPluginContext, generator: TeacssGenerator, moduleTokens: ModuleTokens): ProjectInfo {
  return {
    version: generator.version,
    root: ctx.root,
    modules: [...moduleTokens.keys()].sort(),
    configSources: ctx.getConfigFileList?.() ?? [],
    config: configSummary(generator),
  };
}

const gzipLen = (css: string) => gzipSync(Buffer.from(css)).length;

/**
 * A connect-style request handler serving the inspector's JSON API. Reads the
 * live generator/context — no engine state is duplicated beyond the per-module
 * token map the plugin tracks. Mount it under `/${API_BASE}`.
 */
export function createInspectorApi(ctx: TeacssPluginContext, moduleTokens: ModuleTokens) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const send = (data: unknown, status = 200) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    try {
      await ctx.ready;
      const generator = ctx.generator;

      switch (url.pathname) {
        case "/":
        case "": {
          return send(projectInfo(ctx, generator, moduleTokens));
        }
        case "/overview": {
          const tokens = allTokens(moduleTokens);
          const input = tokens.size ? tokens : ctx.tokens;
          const dto = await generateDTO(generator, input, { moduleTokens });
          return send({ ...dto, gzipSize: gzipLen(dto.css) });
        }
        case "/repl": {
          const token = url.searchParams.get("token") ?? "";
          const safelist = url.searchParams.get("safelist") === "true";
          return send(await generateDTO(generator, token, { safelist }));
        }
        case "/module": {
          const id = url.searchParams.get("id") ?? "";
          const code = ctx.modules.get(id);
          if (code == null) return send({ error: "module not found", id }, 404);
          const tokens = moduleTokens.get(id) ?? new Set<string>();
          const dto = await generateDTO(generator, tokens, { id, moduleTokens });
          return send({ ...dto, id, code, gzipSize: gzipLen(dto.css) });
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
 * `teacss()` — it discovers the live context through that plugin's `teacss:api`
 * and serves the UI at `/${CLIENT_BASE}` with its JSON API at `/${API_BASE}`.
 * Dev-only (`apply: "serve"`).
 */
export default function teacssInspector(): Plugin {
  const moduleTokens: ModuleTokens = new Map();
  let ctx: TeacssPluginContext | undefined;

  return {
    name: "teacss:inspector",
    apply: "serve",

    configResolved(config) {
      const api = config.plugins.find((p) => p.name === "teacss:api")?.api as TeacssApi | undefined;
      ctx = api?.getContext?.();
      if (!ctx) config.logger.warn("[teacss:inspector] no teacss() plugin found — the inspector is disabled.");
    },

    async transform(code, id) {
      if (!ctx) return null;
      if (!ctx.filter(code, id)) return null;
      await ctx.ready;
      const tokens = (await ctx.generator.applyExtractors(code, id, new Set<string>())) as Set<string>;
      if (tokens.size) moduleTokens.set(id, tokens);
      return null;
    },

    async configureServer(server) {
      if (!ctx) return;
      await ctx.ready;
      const clientDir = fileURLToPath(new URL("./client", import.meta.url));
      server.middlewares.use(`/${CLIENT_BASE}`, sirv(clientDir, { single: true, dev: true }));
      server.middlewares.use(`/${API_BASE}`, createInspectorApi(ctx, moduleTokens));
      server.config.logger.info(`\n  \x1b[32m➜\x1b[0m  \x1b[36mTeaCSS Inspector\x1b[0m: \x1b[2mhttp://localhost:${server.config.server.port ?? 5173}/${CLIENT_BASE}/\x1b[0m\n`);
    },
  };
}
