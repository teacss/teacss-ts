import type { Preset, TeacssGenerator } from "@teacss/core";
import type { IconsAPI } from "@teacss/preset-icons";

export async function transformIconString(generator: TeacssGenerator, icon: string, color?: string) {
  const presetIcons = generator.config.presets?.flat()?.find((i) => i.name === "@teacss/preset-icons") as Preset | undefined;

  if (!presetIcons) {
    console.warn("@teacss/preset-icons not found, icon() directive will be kept as-is");
    return;
  }

  const api = presetIcons.api as IconsAPI;
  const parsed = await api.resolveIcon(icon);
  if (parsed) return `url("data:image/svg+xml;utf8,${color ? api.encodeSvgForCss(parsed.svg).replace(/currentcolor/gi, color) : api.encodeSvgForCss(parsed.svg)}")`;
}
