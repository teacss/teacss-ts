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
      theme: "theme",
      screen: "screen",
      teacss: "teacss",
    },
    options.directiveMap || {},
  );

  const fileMap = new Map();
  const fileClassMap = new Map();
  const classes = new Set<string>();
  const targetCache = new Set<string>();
  const loadConfig = createRecoveryConfigLoader();
  const config = loadConfig(cwd, configOrPath);

  let generator: TeacssGenerator;
  let promises: Promise<void>[] = [];
  let last_config_mtime = 0;
  const targetRE = new RegExp(Object.values(directiveMap).join("|"));

  return async function plugin(root: Root, result: Result) {
    const from = result.opts.from?.split("?")[0];

    if (!from) return;

    const source = root.toString();
    let isTarget = targetCache.has(from);
    const isScanTarget = source.includes(`@${directiveMap.teacss}`);

    if (targetRE.test(source) || hasThemeFn(source) || hasIconFn(source)) {
      if (!isTarget) {
        root.walkAtRules((rule) => {
          if (rule.name === directiveMap.teacss || rule.name === directiveMap.apply || rule.name === directiveMap.screen) {
            isTarget = true;
          }

          if (isTarget) return false;
        });

        if (!isTarget) {
          root.walkDecls((decl) => {
            if (hasThemeFn(decl.value) || hasIconFn(decl.value)) {
              isTarget = true;
              return false;
            }
          });
        }

        if (isTarget) {
          targetCache.add(from);
        }
      }
    } else if (targetCache.has(from)) {
      targetCache.delete(from);
      isTarget = false;
    }

    if (!isTarget) return;

    try {
      const cfg = await config;
      if (!generator) {
        generator = await createGenerator(cfg.config);
      } else if (cfg.sources.length) {
        const config_mtime = (await stat(cfg.sources[0])).mtimeMs;
        if (config_mtime > last_config_mtime) {
          generator = await createGenerator((await loadConfig(cwd, configOrPath)).config);
          last_config_mtime = config_mtime;
        }
      }
    } catch (error: any) {
      throw new Error(`TeaCSS config not found: ${error.message}`);
    }

    const globs = generator.config.content?.filesystem ?? defaultFilesystemGlobs;
    const needCheckNodeMoudules = globs.some((i) => i.includes("node_modules"));
    const plainContent = [...inlineOptionContent, ...(generator.config.content?.inline ?? [])];

    const entries = await glob(isScanTarget ? globs : [from], {
      cwd,
      absolute: true,
      ignore: needCheckNodeMoudules ? undefined : ["**/node_modules/**"],
      expandDirectories: false,
    });

    await parseApply(root, generator, directiveMap.apply);
    await parseTheme(root, generator);
    await parseScreen(root, generator, directiveMap.screen);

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
