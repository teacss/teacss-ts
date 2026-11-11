import type { IconifyLoaderOptions } from "@iconify/utils";
import { loadIcon } from "@iconify/utils";
import { encodeSvgForCss } from "@iconify/utils/lib/svg/encode-svg-for-css";
import type { CSSObject, Preset } from "@teacss/core";
import { definePreset, getEnvFlags, PRESET_OPTIONS_KEYS, tagPresetOptions, warnOnce } from "@teacss/core";
import { BUNDLED_COLLECTIONS, loadBundledIcon } from "./bundled";
import { iconRuleRE } from "./syntax";
import type { CustomCollection, IconsOptions, ParsedIcon } from "./types";

/**
 * Collection prefixes the preset recognizes on its own — the ones with bundled
 * data. Any other prefix has to be supplied through the `collections` option,
 * whose custom names join the bundled ones in use per instance.
 */
const icons = BUNDLED_COLLECTIONS;

export { BUNDLED_COLLECTIONS, type IconsOptions, icons, type ParsedIcon };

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

interface CollectionSources {
  /** The bundled collections icons resolve from: the ones the option names, or all of them when it names none. */
  readonly bundled: readonly string[];
  /** The caller's collections. One under a bundled name replaces that collection. */
  readonly custom: Record<string, CustomCollection>;
}

function collectionSources(collections: IconsOptions["collections"] = {}): CollectionSources {
  const entries: [string, true | CustomCollection | undefined][] = Array.isArray(collections) ? collections.map((name) => [name, true]) : Object.entries(collections);
  const named = entries.filter(([, source]) => source === true).map(([name]) => name);
  const unknown = named.find((name) => !icons.includes(name));
  if (unknown !== undefined) throw new TypeError(`[@teacss/preset-icons] collections: "${unknown}" is not a bundled collection (${icons.join(", ")}); give it data or a loader`);
  const custom = entries.filter((entry): entry is [string, CustomCollection] => typeof entry[1] === "function" || (typeof entry[1] === "object" && entry[1] !== null));
  return { bundled: named.length ? named : icons, custom: Object.fromEntries(custom) };
}

/**
 * Map key for one icon's recorded loader failure. The separator is a NUL, which
 * no collection or icon name can hold — written as an escape, never as a raw
 * 0x00 byte: a literal NUL makes git classify this file as binary, so the file
 * loses its diff and `git grep`, and the repository's own format-on-save
 * rewrites the byte to U+FFFD, silently changing the separator.
 */
function failureKey(collection: string, name: string): string {
  return `${collection}\0${name}`;
}

/**
 * `@iconify/utils` prints a raw stack with a bare `console.warn` whenever a
 * `collections` loader throws — once in `loadIcon`, again in `getCustomIcon` —
 * and neither site consults the `warn` loader option. So catch inside the
 * loader: iconify never sees a throw, the preset's own `warn` option stays the
 * only thing that decides whether anything is printed, and the reason iconify
 * would otherwise swallow is recorded for the warning below.
 */
function guardCollection(collection: string, entry: CustomCollection, failures: Map<string, string>): CustomCollection {
  const record = (name: string, error: unknown) => {
    failures.set(failureKey(collection, name), error instanceof Error ? error.message : String(error));
  };

  if (typeof entry === "function") {
    // A `CustomIconLoader` or a `() => IconifyJSON` factory; iconify calls both
    // with the icon name.
    return (async (name: string) => {
      try {
        return await (entry as (name: string) => unknown)(name);
      } catch (error) {
        record(name, error);
        return undefined;
      }
    }) as CustomCollection;
  }

  // An `InlineCollection`: each value may itself be a throwing function.
  return Object.fromEntries(
    Object.entries(entry).map(([name, value]) => [
      name,
      typeof value === "function"
        ? async () => {
            try {
              return await value();
            } catch (error) {
              record(name, error);
              return undefined;
            }
          }
        : value,
    ]),
  ) as CustomCollection;
}

export const presetIcons = /* @__PURE__ */ definePreset((options: IconsOptions = {}) => {
  const { scale = 1, mode = "auto", warn = false, extraProperties = {}, customizations = {}, layer = "icons", unit, processor } = options;
  const sources = collectionSources(options.collections);

  const flags = getEnvFlags();

  // Reasons recorded by `guardCollection`, keyed per icon and consumed once.
  const loaderFailures = new Map<string, string>();
  const guardedCollections = Object.fromEntries(Object.entries(sources.custom).map(([collection, entry]) => [collection, guardCollection(collection, entry, loaderFailures)]));

  const loaderOptions: IconifyLoaderOptions = {
    addXmlNs: true,
    scale,
    customCollections: guardedCollections,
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
  const collectionNames = new Set<string>([...sources.bundled, ...Object.keys(sources.custom)]);

  const resolveIcon = async (name: string, usedProps?: Record<string, string>): Promise<ParsedIcon | undefined> => {
    const parsedName = parseIconName(name, collectionNames);
    if (!parsedName) return;

    // Bundled data is imported on demand and cached by the module system, so no memoization is needed here.
    const load = Object.hasOwn(sources.custom, parsedName.collection) ? loadIcon : loadBundledIcon;
    const svg = await load(parsedName.collection, parsedName.name, usedProps ? { ...loaderOptions, usedProps } : loaderOptions);
    if (svg) return { ...parsedName, svg };

    // `loadIcon` swallows a throwing loader and returns nothing, so the reason
    // only exists where the guard recorded it. Reject with it so the rule's
    // catch reports why, instead of a bare "failed to load".
    const key = failureKey(parsedName.collection, parsedName.name);
    const failure = loaderFailures.get(key);
    if (failure === undefined) return undefined;
    loaderFailures.delete(key);
    throw new Error(failure);
  };

  const preset: Preset = {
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
              "forced-color-adjust": "preserve-parent-color",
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
            mode: _mode,
          });

          return cssObject;
        },
        { layer },
      ],
    ],
  };
  return tagPresetOptions(preset, PRESET_OPTIONS_KEYS.icons, options);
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
