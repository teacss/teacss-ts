import { designColors } from "../../../packages-presets/preset-official/src/design";

export interface DesignToken {
  name: string;
  value: string;
  use: string;
}
export interface DesignTokenGroup {
  title: string;
  tokens: DesignToken[];
}

const uses: Record<string, string> = {
  background: "Soft surface; pair with foreground.",
  "background-hover": "Hovered soft surface.",
  "background-active": "Selected or pressed soft surface.",
  foreground: "Text and icons on soft surfaces.",
  border: "Decorative separator; use border-strong for control boundaries.",
  "border-strong": "Control boundary.",
  solid: "Solid action background; pair with solid-foreground.",
  "solid-hover": "Hovered solid action.",
  "solid-foreground": "Text and icons on solid actions.",
};

/** Names and values come directly from the owning preset. */
export const designTokenGroups: DesignTokenGroup[] = ["primary", "neutral", "global", "status", "focused"].map((title) => ({
  title,
  tokens: Object.entries(designColors)
    .filter(([name]) => (title === "global" ? ["background", "foreground", "border", "backdrop"].includes(name) : title === "status" ? /^(general|success|warning|failure)(-|$)/.test(name) : name === title || name.startsWith(`${title}-`)))
    .map(([name, value]) => ({
      name: `color-${name}`,
      value,
      use: name === "focused" ? "Focus outline or indicator; apply with @focus-visible." : name === "backdrop" ? "Transparent black dialog backdrop." : (uses[name.replace(/^(primary|neutral|general|success|warning|failure|focused)-?/, "")] ?? "Emphasized text and icons on ordinary surfaces."),
    })),
}));

export const designDefinition = `/* Official semantic defaults; Standard supplies role palettes. */
${Object.entries(designColors)
  .map(([name, value]) => `--color-${name}: ${value};`)
  .join("\n")}`;
