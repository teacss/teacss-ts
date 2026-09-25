import { presetIcons } from "./core";

export * from "./core";

/**
 * Use bundled icons with Pure CSS for TeaCSS.
 *
 * Icon data comes from the bundled Iconify dependencies and resolves as module
 * imports, so generation never reaches the network, a registry, or the
 * filesystem. Other collections resolve only from `collections`.
 *
 * @example
 *
 * ```html
 * <div class="icon:lucide-alarm-clock"></div>
 * <div class="icon:lucide-house font-size:3x"></div>
 * <button class="icon:lucide-sun icon:lucide-moon@dark"></button>
 * <span class="icon:brands-github"></span>
 * ```
 *
 */
export default presetIcons;
