import type { IconifyLoaderOptions, UniversalIconLoader } from "@iconify/utils";
import type { Preset, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import type { IconsAPI, IconsOptions } from "@teacss/preset-icons";

export async function transformIconString(generator: TeacssGenerator, icon: string, color?: string) {
  const presetIcons = generator.config.presets?.flat()?.find((i) => i.name === "@teacss/preset-icons") as Preset | undefined;

  if (!presetIcons) {
    console.warn("@teacss/preset-icons not found, icon() directive will be kept as-is");
    return;
  }

  const { scale = 1, prefix = "i-", collections: customCollections, customizations = {}, autoInstall = false, iconifyCollectionsNames, collectionsNodeResolvePath, unit } = presetIcons.options as IconsOptions;

  const api = presetIcons.api as IconsAPI;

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

  const loader: UniversalIconLoader = (await api.createNodeLoader?.()) || (async () => undefined);

  for (const p of toArray(prefix)) {
    if (icon.startsWith(p)) {
      icon = icon.slice(p.length);
      const parsed = await api.parseIconWithLoader(icon, loader, loaderOptions, iconifyCollectionsNames);
      if (parsed) return `url("data:image/svg+xml;utf8,${color ? api.encodeSvgForCss(parsed.svg).replace(/currentcolor/gi, color) : api.encodeSvgForCss(parsed.svg)}")`;
    }
  }
}
