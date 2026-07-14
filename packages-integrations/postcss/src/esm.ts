// ESM-entry, lazy loaded the actual the plugin entry.

import { readFile, stat } from "node:fs/promises";
import { normalize } from "node:path";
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

export function createPlugin(options: TeacssPostcssPluginOptions) {
  const { cwd = process.cwd(), configOrPath } = options;
  const inlineOptionContent = (options.content ?? []).map((content, idx) => {
    if (typeof content === "string") return content;
    const extension = content.extension.replace(/^\./, "") || "html";
    return { code: content.raw, id: `__postcss_content_${idx}.${extension}` };
  });

  const directiveMap = Object.assign(
    {
      apply: "apply",
      screen: "screen",
      teacss: "teacss",
    },
    options.directiveMap || {},
  );

  const fileMap = new Map();
  const fileClassMap = new Map();
  const loadConfig = createRecoveryConfigLoader();
  let config: ReturnType<typeof loadConfig> | undefined;

  const getConfig = () => {
    config ??= loadConfig(cwd, configOrPath).catch((error) => {
      config = undefined;
      throw error;
    });
    return config;
  };

  let generator: TeacssGenerator;
  let last_config_mtime = 0;
  const directiveNames = new Set(Object.values(directiveMap));

  return async function plugin(root: Root, result: Result) {
    const from = result.opts.from?.split("?")[0];

    if (!from) return;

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

    try {
      const cfg = await getConfig();
      if (!generator) {
        generator = await createGenerator(cfg.config);
        if (cfg.sources.length) last_config_mtime = (await stat(cfg.sources[0])).mtimeMs;
      } else if (cfg.sources.length) {
        const config_mtime = (await stat(cfg.sources[0])).mtimeMs;
        if (config_mtime > last_config_mtime) {
          const nextConfig = await loadConfig(cwd, configOrPath);
          config = Promise.resolve(nextConfig);
          generator = await createGenerator(nextConfig.config);
          fileMap.clear();
          fileClassMap.clear();
          last_config_mtime = config_mtime;
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`TeaCSS config not found: ${message}`);
    }

    const globs = generator.config.content?.filesystem ?? defaultFilesystemGlobs;
    const needCheckNodeModules = globs.some((i) => i.includes("node_modules"));
    const plainContent = [...inlineOptionContent, ...(generator.config.content?.inline ?? [])];

    const entries = await glob(isScanTarget ? globs : [from], {
      cwd,
      absolute: true,
      ignore: needCheckNodeModules ? undefined : ["**/node_modules/**"],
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
    let promises: Promise<void>[] = [];
    promises.push(
      ...plainContent.map(async (c, idx) => {
        if (typeof c === "function") c = await c();
        if (typeof c === "string") c = { code: c };
        const { matched } = await generator.generate(c.code, { id: c.id ?? `__plain_content_${idx}__` });

        for (const candidate of matched) classes.add(candidate);
      }),
    );
    await Promise.all(promises);
    promises = [];

    const BATCH_SIZE = 500;

    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      const batch = entries.slice(i, i + BATCH_SIZE);
      promises.push(
        ...batch.map(async (file) => {
          result.messages.push({
            type: "dependency",
            plugin: directiveMap.teacss,
            file: normalize(file),
            parent: from,
          });

          const { mtimeMs } = await stat(file);

          if (fileMap.has(file) && mtimeMs <= fileMap.get(file)) return;

          fileMap.set(file, mtimeMs);

          const content = await readFile(file, "utf8");
          const { matched } = await generator.generate(content, {
            id: file,
          });

          fileClassMap.set(file, matched);
        }),
      );
      await Promise.all(promises);
      promises = [];
    }

    for (const set of fileClassMap.values()) {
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
