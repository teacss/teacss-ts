import type { UniversalIconLoader } from "@iconify/utils";
import { searchForIcon } from "@iconify/utils/lib/loader/modern";
import { icons as lucideIconSet } from "@iconify-json/lucide";
import { BUNDLED_COLLECTION } from "./core";

export { lucideIconSet };

/**
 * Resolve `lucide` icons from the `@iconify-json/lucide` dataset installed
 * alongside this package. The data is read as an ordinary module import — no
 * filesystem probing, no registry install, no CDN — so a build never needs the
 * network to emit icon CSS.
 *
 * Other collections fall through so a caller-supplied `collections` loader can
 * still answer for them.
 */
export const loadBundledIcon: UniversalIconLoader = async (collection, icon, options) => {
  if (collection !== BUNDLED_COLLECTION) return;
  // Accept the camelCase and digit-separated spellings Iconify tolerates
  // alongside the canonical kebab-case id.
  const ids = [icon, icon.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase(), icon.replace(/([a-z])(\d+)/g, "$1-$2")];
  return await searchForIcon(lucideIconSet, collection, ids, options);
};
