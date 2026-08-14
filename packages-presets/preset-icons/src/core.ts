import type { IconifyLoaderOptions } from "@iconify/utils";
import { loadIcon } from "@iconify/utils";
import { encodeSvgForCss } from "@iconify/utils/lib/svg/encode-svg-for-css";
import type { CSSObject } from "@teacss/core";
import { definePreset, getEnvFlags, warnOnce } from "@teacss/core";
import { iconRuleRE } from "./syntax";
import type { IconsOptions, ParsedIcon } from "./types";

/** The only collection with bundled data — see `./lucide.ts`. */
export const BUNDLED_COLLECTION = "lucide";

/**
 * Collection prefixes the preset recognizes on its own. Only `lucide` ships
 * data; any other prefix has to be supplied through the `collections` option,
 * whose keys join this set per instance.
 */
const icons = [BUNDLED_COLLECTION];

export { type IconsOptions, icons, type ParsedIcon };

interface ParsedIconName {
  collection: string;
  name: string;
}

/**
 * API for preset-icons
 */
export interface IconsAPI {
  encodeSvgForCss: typeof encodeSvgForCss;
  resolveIcon: (name: string) => Promise<ParsedIcon | undefined>;
}

/**
 * Load the bundled `lucide` data, then fall back to `loadIcon` for the
 * caller's `collections` entries. The dynamic import keeps the dataset in its
 * own chunk, fetched once the first icon is matched; the module system caches
 * it, so no memoization is needed here.
 */
async function loadAnyIcon(collection: string, name: string, options: IconifyLoaderOptions): Promise<string | undefined> {
  const { loadBundledIcon } = await import("./lucide");
  return (await loadBundledIcon(collection, name, options)) ?? (await loadIcon(collection, name, options));
}

export const presetIcons = /* @__PURE__ */ definePreset((options: IconsOptions = {}) => {
  const { scale = 1, mode = "auto", warn = false, collections: customCollections, extraProperties = {}, customizations = {}, layer = "icons", unit, processor } = options;

  const flags = getEnvFlags();

  const loaderOptions: IconifyLoaderOptions = {
    addXmlNs: true,
    scale,
    customCollections,
    // avoid warn from @iconify/loader: we'll warn below if not found
    warn: undefined,
    customizations: {
      ...customizations,
      additionalProps: { ...extraProperties },
      trimCustomSvg: true,
      async iconCustomizer(collection, icon, props) {
        await customizations.iconCustomizer?.(collection, icon, props);
        if (unit) {
          if (!props.width) props.width = `${scale}${unit}`;
          if (!props.height) props.height = `${scale}${unit}`;
        }
      },
    },
  };
  const collectionNames = new Set<string>([...icons, ...Object.keys(customCollections || {})]);

  const resolveIcon = async (name: string, usedProps?: Record<string, string>): Promise<ParsedIcon | undefined> => {
    const parsedName = parseIconName(name, collectionNames);
    if (!parsedName) return;

    const svg = await loadAnyIcon(parsedName.collection, parsedName.name, usedProps ? { ...loaderOptions, usedProps } : loaderOptions);
    return svg ? { ...parsedName, svg } : undefined;
  };

  return {
    name: "@teacss/preset-icons",
    enforce: "pre",
    options,
    layers: { [layer]: -30 },
    api: <IconsAPI>{
      encodeSvgForCss,
      resolveIcon: (name) => resolveIcon(name),
    },
    rules: [
      [
        iconRuleRE,
        async (matcher) => {
          let [full, body, _mode = mode] = matcher as [string, string, IconsOptions["mode"]];

          const usedProps: Record<string, string> = {};
          let parsed: ParsedIcon | undefined;
          try {
            parsed = await resolveIcon(body, usedProps);
          } catch (error) {
            // A rejected load (a throwing `collections` loader, invalid
            // collection data) degrades like an unresolvable icon instead of
            // aborting the whole generation.
            if (warn && !flags.isESLint) warnOnce(`failed to load icon "${full}": ${error instanceof Error ? error.message : String(error)}`);
            return;
          }

          if (!parsed) {
            if (warn && !flags.isESLint) warnOnce(`failed to load icon "${full}"`);
            return;
          }

          let cssObject: CSSObject;
          const url = `url("data:image/svg+xml;utf8,${encodeSvgForCss(parsed.svg)}")`;

          if (_mode === "auto") _mode = /currentcolor/i.test(parsed.svg) ? "mask" : "bg";

          if (_mode === "mask") {
            // Thanks to https://codepen.io/noahblon/post/coloring-svgs-in-css-background-images
            cssObject = {
              "--tea-icon": url,
              display: "inline-block",
              "-webkit-mask": "var(--tea-icon) no-repeat",
              mask: "var(--tea-icon) no-repeat",
              "-webkit-mask-size": "100% 100%",
              "mask-size": "100% 100%",
              "background-color": "currentColor",
              "background-image": "none",
              // for Safari https://github.com/elk-zone/elk/pull/264
              color: "inherit",
              ...usedProps,
            };
          } else {
            cssObject = {
              display: "inline-block",
              "-webkit-mask": "none",
              mask: "none",
              background: `${url} no-repeat`,
              "background-size": "100% 100%",
              "background-color": "transparent",
              ...usedProps,
            };
          }

          await processor?.(cssObject, {
            ...parsed,
            icon: parsed.name,
            mode: _mode,
          });

          return cssObject;
        },
        { layer },
      ],
    ],
  };
});

function parseIconName(body: string, collectionNames: ReadonlySet<string>): ParsedIconName | undefined {
  const parts = body.split("-");
  if (parts.length < 2 || parts.some((part) => part.length === 0)) return;

  for (let index = parts.length - 1; index >= 1; index--) {
    const collection = parts.slice(0, index).join("-");
    if (!collectionNames.has(collection)) continue;
    return { collection, name: parts.slice(index).join("-") };
  }
}
