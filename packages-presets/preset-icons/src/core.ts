import type { IconifyJSON } from "@iconify/types";
import type { IconifyLoaderOptions, UniversalIconLoader } from "@iconify/utils";
import { quicklyValidateIconSet } from "@iconify/utils";
import { searchForIcon } from "@iconify/utils/lib/loader/modern";
import { encodeSvgForCss } from "@iconify/utils/lib/svg/encode-svg-for-css";
import type { CSSObject } from "@teacss/core";
import { definePreset, getEnvFlags, warnOnce } from "@teacss/core";
import icons from "./collections";
import { iconRuleRE } from "./syntax";
import type { IconsOptions, ParsedIcon } from "./types";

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
  parseIconWithLoader: typeof parseIconWithLoader;
  resolveIcon: (name: string) => Promise<ParsedIcon | undefined>;
}

export function createPresetIcons(lookupIconLoader: (options: IconsOptions) => Promise<UniversalIconLoader>) {
  return definePreset((options: IconsOptions = {}) => {
    const { scale = 1, mode = "auto", warn = false, iconifyCollectionsNames, collections: customCollections, extraProperties = {}, customizations = {}, autoInstall = false, collectionsNodeResolvePath, layer = "icons", unit, processor } = options;

    const flags = getEnvFlags();

    const loaderOptions: IconifyLoaderOptions = {
      addXmlNs: true,
      scale,
      customCollections,
      autoInstall,
      cwd: collectionsNodeResolvePath,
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
    const collectionNames = new Set<string>([...icons, ...(iconifyCollectionsNames || []), ...Object.keys(customCollections || {})]);

    let loaderPromise: Promise<UniversalIconLoader> | undefined;

    const getIconLoader = () => {
      if (!loaderPromise) {
        const request = Promise.resolve().then(() => lookupIconLoader(options));
        loaderPromise = request;
        void request.catch(() => {
          if (loaderPromise === request) loaderPromise = undefined;
        });
      }
      return loaderPromise;
    };

    const resolveIcon = async (name: string, usedProps?: Record<string, string>): Promise<ParsedIcon | undefined> => {
      const parsedName = parseIconName(name, collectionNames);
      if (!parsedName) return;

      const iconLoader = await getIconLoader();
      return loadParsedIcon(parsedName, iconLoader, usedProps ? { ...loaderOptions, usedProps } : loaderOptions);
    };

    return {
      name: "@teacss/preset-icons",
      enforce: "pre",
      options,
      layers: { [layer]: -30 },
      api: <IconsAPI>{
        encodeSvgForCss,
        parseIconWithLoader,
        resolveIcon: (name) => resolveIcon(name),
      },
      rules: [
        [
          iconRuleRE,
          async (matcher) => {
            let [full, body, _mode = mode] = matcher as [string, string, IconsOptions["mode"]];

            const usedProps: Record<string, string> = {};
            const parsedName = parseIconName(body, collectionNames);
            // Loader initialization failures stay loud (and retryable) — they
            // are configuration problems, not per-icon conditions.
            const iconLoader = parsedName ? await getIconLoader() : undefined;
            let parsed: Awaited<ReturnType<typeof resolveIcon>>;
            try {
              parsed = parsedName && iconLoader ? await loadParsedIcon(parsedName, iconLoader, { ...loaderOptions, usedProps }) : undefined;
            } catch (error) {
              // A rejected per-icon load (CDN fetch failure, invalid
              // collection data) degrades like an unresolvable icon instead
              // of aborting the whole generation.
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
}

export function combineLoaders(loaders: UniversalIconLoader[]) {
  return (async (...args) => {
    for (const loader of loaders) {
      if (!loader) continue;
      const result = await loader(...args);
      if (result) return result;
    }
  }) as UniversalIconLoader;
}

export function createCDNFetchLoader(fetcher: (url: string) => Promise<IconifyJSON>, cdnBase: string, cacheMap: Map<string, IconifyJSON | Promise<IconifyJSON>> = new Map()): UniversalIconLoader {
  function fetchCollection(name: string) {
    if (!cacheMap.has(name)) {
      const request = Promise.resolve()
        .then(() => fetcher(`${cdnBase}@iconify-json/${name}/icons.json`))
        .then((data) => {
          const iconSet = quicklyValidateIconSet(data);
          if (!iconSet || iconSet.prefix !== name) throw new TypeError(`Invalid Iconify collection data for "${name}"`);
          return iconSet;
        });
      cacheMap.set(name, request);
      void request.catch(() => {
        if (cacheMap.get(name) === request) cacheMap.delete(name);
      });
    }
    return cacheMap.get(name)!;
  }

  return async (collection, icon, options) => {
    const iconSet = await fetchCollection(collection);
    if (iconSet) {
      // possible icon names
      const ids = [icon, icon.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase(), icon.replace(/([a-z])(\d+)/g, "$1-$2")];
      return await searchForIcon(iconSet, collection, ids, options);
    }
  };
}

export async function parseIconWithLoader(body: string, loader: UniversalIconLoader, options: IconifyLoaderOptions = {}, safeCollectionsNames: string[] = []): Promise<ParsedIcon | undefined> {
  const collectionNames = new Set<string>([...icons, ...safeCollectionsNames, ...Object.keys(options.customCollections || {})]);
  const parsedName = parseIconName(body, collectionNames);
  if (!parsedName) return;
  return loadParsedIcon(parsedName, loader, options);
}

function parseIconName(body: string, collectionNames: ReadonlySet<string>): ParsedIconName | undefined {
  const parts = body.split("-");
  if (parts.length < 2 || parts.some((part) => part.length === 0)) return;

  for (let index = parts.length - 1; index >= 1; index--) {
    const collection = parts.slice(0, index).join("-");
    if (!collectionNames.has(collection)) continue;
    return { collection, name: parts.slice(index).join("-") };
  }
}

async function loadParsedIcon(parsedName: ParsedIconName, loader: UniversalIconLoader, options: IconifyLoaderOptions): Promise<ParsedIcon | undefined> {
  const svg = await loader(parsedName.collection, parsedName.name, options);
  if (!svg) return;
  return { ...parsedName, svg };
}
