// The public entry stays tiny on purpose: it enables Node's compile cache and
// defers the implementation graph (core, runtime, config, directives) to the
// first hook call, so a fresh process compiles that graph after the cache is
// on and every later process loads it from the cache.
import { createRequire } from "node:module";
import type { UserConfigDefaults } from "@teacss/core";
import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import type { Plugin } from "vite";
import type { TeacssVitePluginConfig } from "./types";

export * from "./types";

export function defineConfig<Theme extends object>(config: TeacssVitePluginConfig<Theme>) {
  return config;
}

enableNodeCompileCache();

const require = createRequire(import.meta.url);

export function pluginTeacss<Theme extends object>(configOrPath?: TeacssVitePluginConfig<Theme> | string, defaults: UserConfigDefaults = {}): Plugin[] {
  let plugins: Plugin[] | undefined;
  // `require` of the ESM implementation loads it synchronously (the graph has no
  // top-level await), because two consumers are synchronous: `api.getContext()`
  // is called before any hook by the Astro integration's tests, and rollup's
  // `augmentChunkHash` hook cannot await.
  const load = (): Plugin[] => {
    plugins ??= (require("./impl.js") as typeof import("./impl")).createTeacssPlugins<Theme>(configOrPath, defaults);
    return plugins;
  };
  type HookArgs = unknown[];
  const hook = (index: number, name: string) =>
    function (this: unknown, ...args: HookArgs) {
      const target = (load()[index] as unknown as Record<string, (...inner: HookArgs) => unknown>)[name];
      return target.call(this, ...args);
    };
  const handler = (index: number, name: string) =>
    function (this: unknown, ...args: HookArgs) {
      const target = (load()[index] as unknown as Record<string, { handler: (...inner: HookArgs) => unknown }>)[name];
      return target.handler.call(this, ...args);
    };
  return [
    {
      name: "teacss",
      enforce: "pre",
      config: hook(0, "config"),
      configEnvironment: hook(0, "configEnvironment"),
      configResolved: hook(0, "configResolved"),
      buildStart: hook(0, "buildStart"),
      buildEnd: hook(0, "buildEnd"),
      configureServer: hook(0, "configureServer"),
      closeBundle: hook(0, "closeBundle"),
      closeWatcher: hook(0, "closeWatcher"),
      transformIndexHtml: { order: "pre", handler: handler(0, "transformIndexHtml") },
      resolveId: hook(0, "resolveId"),
      load: hook(0, "load"),
      transform: hook(0, "transform"),
      watchChange: hook(0, "watchChange"),
      generateBundle: hook(0, "generateBundle"),
    },
    {
      name: "teacss:api",
      enforce: "post",
      api: {
        getContext: () => (load()[1] as { api?: { getContext: () => unknown } }).api?.getContext(),
        getMode: () => "global" as const,
      },
      transform: hook(1, "transform"),
      augmentChunkHash: hook(1, "augmentChunkHash"),
      renderChunk: hook(1, "renderChunk"),
      generateBundle: { order: "post", handler: handler(1, "generateBundle") },
    },
    { name: "teacss:easing-source", enforce: "pre", transform: hook(2, "transform") },
    { name: "teacss:easing-output", enforce: undefined, transform: hook(3, "transform") },
  ] as Plugin[];
}
