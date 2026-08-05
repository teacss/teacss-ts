import { join } from "node:path";
import type { TeacssPluginContext, UserConfigDefaults } from "@teacss/core";
import { type TeacssVitePluginAPI, type TeacssVitePluginConfig, pluginTeacss as VitePlugin } from "@teacss/vite";
import type { AstroIntegration } from "astro";
import type { Plugin } from "vite";
import { normalizePath } from "vite";

const INJECT_ID = "teacss-astro";

export interface AstroIntegrationConfig<Theme extends object = object> extends TeacssVitePluginConfig<Theme> {
  /**
   * Inject the TeaCSS entry (`import "virtual:teacss.css"`) into every page.
   * Pass complete module code to replace the default statement. A replacement
   * must import `virtual:teacss.css` itself when the generated stylesheet is
   * still needed; use `injectExtra` to add modules without replacing it.
   *
   * @default true
   */
  injectEntry?: boolean | string;
  /**
   * Extra module statements to inject into every page.
   *
   * @default []
   */
  injectExtra?: string[];
}

/** A small Vite plugin that serves the per-page injection module for Astro. */
function AstroInjectPlugin(injects: string[]): Plugin {
  const injectedCode = injects.join("\n");
  let root: string;
  let ctx: TeacssPluginContext<TeacssVitePluginConfig>;

  return {
    name: "teacss:astro",
    enforce: "pre",
    configResolved(config) {
      root = config.root;
      const api = config.plugins.find((p) => p.name === "teacss:api")?.api as TeacssVitePluginAPI | undefined;
      if (!api) throw new Error("[@teacss/astro] Unable to find TeaCSS Vite plugin API");
      ctx = api.getContext();
    },
    async resolveId(id, importer) {
      if (id === INJECT_ID) return id;
      const { RESOLVED_ID_RE } = await ctx.getVMPRegexes();
      // Align Astro's dev id with the generated stylesheet path.
      if (RESOLVED_ID_RE.test(id)) return this.resolve(normalizePath(join(root, id)), importer, { skipSelf: true });
    },
    load(id) {
      if (id === INJECT_ID) return injectedCode;
    },
  };
}

export function pluginTeacss<Theme extends object>(options: AstroIntegrationConfig<Theme> = {}, defaults: UserConfigDefaults = {}): AstroIntegration {
  const { injectEntry = true, injectExtra = [], ...config } = options;
  // Explicitly-undefined fields must not count as an inline config — that
  // would switch the vite plugin out of CSS-entry discovery.
  const viteConfig = Object.values(config).some((value) => value !== undefined) ? (config as TeacssVitePluginConfig<Theme>) : undefined;

  const injects: string[] = [];
  if (injectEntry) injects.push(typeof injectEntry === "string" ? injectEntry : 'import "virtual:teacss.css";');
  injects.push(...injectExtra);

  return {
    name: "@teacss/astro",
    hooks: {
      "astro:config:setup": ({ updateConfig, injectScript }) => {
        updateConfig({
          vite: {
            // Cast at the boundary: Astro and @teacss/vite may resolve different
            // `vite` type instances, which are structurally but not nominally equal.
            plugins: [...VitePlugin(viteConfig, defaults), AstroInjectPlugin(injects)] as any,
          },
        });

        if (injects.length) injectScript("page-ssr", `import ${JSON.stringify(INJECT_ID)}`);
      },
    },
  };
}
