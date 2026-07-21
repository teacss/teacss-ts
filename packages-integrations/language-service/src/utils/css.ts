import type { TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { setBoundedMapValue } from "./bounded-map";

const remUnitRE = /(-?[\d.]+)rem(\s+!important)?;/;
const CSS_CACHE_LIMIT = 1000;
const cssCache = new WeakMap<TeacssGenerator, { config: TeacssGenerator["config"]; values: Map<string, Promise<string>> }>();
let formatterModules: Promise<{ parserCSS: typeof import("prettier/parser-postcss"); prettier: typeof import("prettier/standalone") }> | undefined;

function unwrapDefault<T>(module: T): T {
  return (module as T & { default?: T }).default ?? module;
}

function loadFormatter() {
  return (formatterModules ??= Promise.all([import("prettier/standalone"), import("prettier/parser-postcss")]).then(([prettier, parserCSS]) => ({
    prettier: unwrapDefault(prettier),
    parserCSS: unwrapDefault(parserCSS),
  })));
}

function cssCacheKey(utilName: string | string[], preflights: boolean) {
  return `${preflights ? "1" : "0"}:${toArray(utilName).join("\u0000")}`;
}

/**
 * Credit to [@voorjaar](https://github.com/voorjaar)
 *
 * @see https://github.com/windicss/windicss-intellisense/issues/13
 * @param str
 */
export function addRemToPxComment(str?: string, remToPixel = 16) {
  if (!str) return "";
  if (remToPixel < 1) return str;
  let index = 0;
  const output: string[] = [];

  while (index < str.length) {
    const rem = str.slice(index).match(remUnitRE);
    if (rem?.index == null) break;
    const px = ` /* ${Number.parseFloat(rem[1]) * remToPixel}px */`;
    const end = index + rem.index + rem[0].length;

    output.push(str.slice(index, end));
    output.push(px);
    index = end;
  }
  output.push(str.slice(index));
  return output.join("");
}

export async function getCSS(generator: TeacssGenerator, utilName: string | string[], preflights = false) {
  let cache = cssCache.get(generator);
  if (!cache || cache.config !== generator.config) {
    cache = { config: generator.config, values: new Map() };
    cssCache.set(generator, cache);
  }
  const generatorCache = cache.values;

  const key = cssCacheKey(utilName, preflights);
  const cached = generatorCache.get(key);
  if (cached) {
    setBoundedMapValue(generatorCache, key, cached, CSS_CACHE_LIMIT);
    return cached;
  }

  const result = generator.generate(new Set(toArray(utilName)), { preflights, safelist: false }).then(({ css }) => css);
  setBoundedMapValue(generatorCache, key, result, CSS_CACHE_LIMIT);
  try {
    return await result;
  } catch (error) {
    if (generatorCache.get(key) === result) generatorCache.delete(key);
    throw error;
  }
}

export async function getPrettiedCSS(generator: TeacssGenerator, util: string | string[], remToPxRatio: number) {
  const [result, { prettier, parserCSS }] = await Promise.all([generator.generate(new Set(toArray(util)), { preflights: false, safelist: false }), loadFormatter()]);
  const css = addRemToPxComment(result.css, remToPxRatio);
  const prettified = await prettier.format(css, {
    parser: "css",
    plugins: [parserCSS],
  });

  return {
    ...result,
    prettified,
  };
}

export async function getPrettiedMarkdown(generator: TeacssGenerator, util: string | string[], remToPxRatio: number) {
  const prettified = (await getPrettiedCSS(generator, util, remToPxRatio)).prettified.trimEnd();
  return `\`\`\`css\n${prettified}\n\`\`\``;
}
