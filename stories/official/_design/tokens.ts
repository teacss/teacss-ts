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

const defaults: Record<string, string> = Object.fromEntries(Object.entries(designColors).map(([key, value]) => [`color-${key}`, value]));
const token = (name: string, use: string): DesignToken => ({ name, value: defaults[name], use });

/** Documentation reads its values from the installed preset defaults. */
export const designTokenGroups: DesignTokenGroup[] = [
  {
    title: "interaction colors",
    tokens: [
      token("color-accent-foreground", "Text on soft accent surfaces."),
      token("color-hover", "Menu, listbox, navigation and ghost-button hover surfaces."),
      token("color-hover-foreground", "Text and icons on hover surfaces."),
      token("color-selected", "Soft selected options and pressed toggles; solid selections can use primary."),
      token("color-selected-foreground", "Text and icons on soft selected surfaces."),
      token("color-placeholder", "Input placeholders and unfilled combobox labels."),
      token("color-readonly", "Read-only input, textarea and field shells."),
      token("color-invalid", "Invalid field borders, required markers and error text; Astra already exposes this override."),
      token("color-border-strong", "Outline actions and joined-control separators; inputs retain color-input."),
      token("color-backdrop", "Dialog, sheet and drawer backdrops."),
    ],
  },
  {
    title: "status surfaces",
    tokens: [
      token("color-info-background", "Soft information alerts and notices."),
      token("color-info-border", "Information boundaries."),
      token("color-info-foreground", "Information text on neutral or soft information surfaces."),
      token("color-success-background", "Soft success alerts, badges and completion states."),
      token("color-success-border", "Success boundaries."),
      token("color-success-foreground", "Success text on neutral or soft success surfaces."),
      token("color-warning-background", "Soft warning alerts and notices."),
      token("color-warning-border", "Warning boundaries; pair with existing color-warning-foreground."),
      token("color-destructive-background", "Soft error alerts and destructive menu items."),
      token("color-destructive-border", "Error boundaries; pair with existing color-destructive-foreground."),
    ],
  },
];

export const designDefinition = `/* Enabled by @preset "official"; shown for reference, not for copying into your entry. */
:where(:root) {
${Object.entries(defaults)
  .map(([name, value]) => `  --${name}: ${value};`)
  .join("\n")}
}`;
