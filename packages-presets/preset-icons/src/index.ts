import type { UniversalIconLoader } from "@iconify/utils";
import { loadIcon } from "@iconify/utils";
import { getEnvFlags } from "@teacss/core";
import { createCDNLoader } from "./cdn";
import { combineLoaders, createCDNFetchLoader, createPresetIcons } from "./core";

export * from "./core";

const _factory = /* @__PURE__ */ createPresetIcons(async (options) => {
  const { cdn, customFetch } = options;

  const loaders: UniversalIconLoader[] = [];
  let hasBaseLoader = false;

  const { isNode, isVSCode, isESLint } = getEnvFlags();

  if (isNode && !isVSCode && !isESLint) {
    const nodeLoader = await createNodeLoader();
    if (nodeLoader !== undefined) {
      loaders.push(nodeLoader);
      hasBaseLoader = true;
    }
  }

  if (!hasBaseLoader) loaders.push(loadIcon);
  if (cdn) loaders.push(customFetch ? createCDNFetchLoader(customFetch, cdn) : await createCDNLoader(cdn));

  return combineLoaders(loaders);
});

/**
 * Use any icon with Pure CSS for TeaCSS.
 *
 * @example
 *
 * ```html
 * <div class="icon:mdi-alarm"></div>
 * <div class="icon:logos-vue font-size:3x"></div>
 * <button class="icon:carbon-sun icon:carbon-moon@dark"></button>
 * ```
 *
 */
export const presetIcons = _factory;

async function createNodeLoader(): Promise<UniversalIconLoader | undefined> {
  try {
    return await import("@iconify/utils/lib/loader/node-loader").then((i) => i?.loadNodeIcon);
  } catch {}
}

export default presetIcons;
